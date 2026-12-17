(() => {
    'use strict';

    // Proteção contra clickjacking: se o site estiver dentro de um iframe de outro domínio,
    // tenta sair do frame. Se o navegador bloquear, oculta o conteúdo.
    if (window.top !== window.self) {
        try {
            window.top.location = window.self.location;
        } catch (erro) {
            document.documentElement.style.display = 'none';
        }
    }

    // Ativa os estados de animação apenas quando o JavaScript está disponível.
    document.documentElement.classList.add('js');

    const cabecalho = document.querySelector('.cabecalho');
    const botaoMenu = document.querySelector('.botao-menu');
    const menu = document.getElementById('menu');
    const links = document.querySelectorAll('.menu-lista a');

    // Sombra do cabeçalho ao rolar a página.
    const atualizarCabecalho = () => cabecalho.classList.toggle('rolado', window.scrollY > 24);
    atualizarCabecalho();
    window.addEventListener('scroll', atualizarCabecalho, { passive: true });

    // Menu hambúrguer.
    const alternarMenu = (abrir) => {
        const estado = typeof abrir === 'boolean' ? abrir : !menu.classList.contains('aberto');
        menu.classList.toggle('aberto', estado);
        botaoMenu.classList.toggle('ativo', estado);
        botaoMenu.setAttribute('aria-expanded', String(estado));
        botaoMenu.setAttribute('aria-label', estado ? 'Fechar menu' : 'Abrir menu');
    };
    botaoMenu.addEventListener('click', () => alternarMenu());
    links.forEach((link) => link.addEventListener('click', () => alternarMenu(false)));
    document.addEventListener('keydown', (evento) => {
        if (evento.key === 'Escape') alternarMenu(false);
    });

    // Destaque do item de menu conforme a seção visível.
    const secoes = [...links].map((link) => document.querySelector(link.getAttribute('href')));
    const observadorSecoes = new IntersectionObserver((entradas) => {
        entradas.forEach((entrada) => {
            if (!entrada.isIntersecting) return;
            links.forEach((link) => {
                link.classList.toggle('ativo', link.getAttribute('href') === '#' + entrada.target.id);
            });
        });
    }, { rootMargin: '-45% 0px -50% 0px' });
    secoes.forEach((secao) => secao && observadorSecoes.observe(secao));

    // Botão "voltar ao topo" aparece após rolar a página.
    const botaoTopo = document.querySelector('.voltar-topo');
    const atualizarTopo = () => botaoTopo.classList.toggle('visivel', window.scrollY > 600);
    atualizarTopo();
    window.addEventListener('scroll', atualizarTopo, { passive: true });
    botaoTopo.addEventListener('click', (evento) => {
        evento.preventDefault();
        const semAnimacao = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: 0, behavior: semAnimacao ? 'auto' : 'smooth' });
    });

    // Revelação suave dos elementos ao entrar na tela.
    const reduzirMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const elementos = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window && !reduzirMovimento) {
        const observadorRevelar = new IntersectionObserver((entradas, obs) => {
            entradas.forEach((entrada) => {
                if (!entrada.isIntersecting) return;
                entrada.target.classList.add('visivel');
                obs.unobserve(entrada.target);
            });
        }, { threshold: 0.12 });
        elementos.forEach((el, indice) => {
            el.style.transitionDelay = `${(indice % 4) * 80}ms`;
            observadorRevelar.observe(el);
        });
    } else {
        elementos.forEach((el) => el.classList.add('visivel'));
    }

    // Formulário "Fale conosco" enviado para o Web3Forms, sem recarregar a página.
    const formulario = document.getElementById('formulario-contato');
    if (formulario) {
        const avisoEnvio = document.getElementById('aviso-envio');
        const botao = formulario.querySelector('button[type="submit"]');
        const chaveConfigurada = !formulario.elements.access_key.value.startsWith('COLE_');
        const mensagens = formulario.dataset;

        const emailValido = (valor) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(valor) && valor.length <= 254;
        const telefoneValido = (valor) => {
            const digitos = valor.replace(/\D/g, '');
            return digitos.length >= 10 && digitos.length <= 13;
        };
        const assuntoValido = (valor) => valor.trim().length >= 3;

        // Cada campo obrigatório tem um validador e um aviso de erro com o mesmo nome.
        const campos = [
            { id: 'email', valido: (v) => emailValido(v.trim()) },
            { id: 'telefone', valido: (v) => telefoneValido(v) },
            { id: 'assunto', valido: (v) => assuntoValido(v) },
        ].map((campo) => ({
            ...campo,
            input: document.getElementById(campo.id),
            erro: document.getElementById('erro-' + campo.id),
        }));

        const mostrarAviso = (texto, tipo) => {
            avisoEnvio.textContent = texto;
            avisoEnvio.className = 'aviso-envio ' + (tipo || '');
        };

        const marcarErro = (campo, invalido) => {
            campo.erro.hidden = !invalido;
            campo.input.setAttribute('aria-invalid', String(invalido));
        };

        if (!chaveConfigurada) {
            botao.disabled = true;
            mostrarAviso(mensagens.msgConfig, 'erro');
        }

        campos.forEach((campo) => {
            campo.input.addEventListener('input', () => {
                if (!campo.erro.hidden && campo.valido(campo.input.value)) marcarErro(campo, false);
            });
        });

        formulario.addEventListener('submit', async (evento) => {
            evento.preventDefault();

            let primeiroInvalido = null;
            campos.forEach((campo) => {
                const invalido = !campo.valido(campo.input.value);
                marcarErro(campo, invalido);
                if (invalido && !primeiroInvalido) primeiroInvalido = campo.input;
            });
            if (primeiroInvalido) {
                primeiroInvalido.focus();
                return;
            }

            const dados = new FormData(formulario);
            // O assunto do e-mail recebido inclui o que a pessoa escreveu no campo Assunto.
            dados.set('subject', 'Site AXISORA: ' + dados.get('assunto').trim());

            botao.disabled = true;
            mostrarAviso(mensagens.msgEnviando, '');

            try {
                const resposta = await fetch(formulario.action, {
                    method: 'POST',
                    headers: { Accept: 'application/json' },
                    body: dados,
                });
                const resultado = await resposta.json();
                if (resultado.success) {
                    formulario.reset();
                    mostrarAviso(mensagens.msgOk, 'sucesso');
                } else {
                    mostrarAviso(mensagens.msgErro, 'erro');
                }
            } catch (erro) {
                mostrarAviso(mensagens.msgConexao, 'erro');
            } finally {
                botao.disabled = !chaveConfigurada;
            }
        });
    }
})();
