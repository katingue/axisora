(() => {
    'use strict';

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
        const campoEmail = document.getElementById('email');
        const erroEmail = document.getElementById('erro-email');
        const avisoEnvio = document.getElementById('aviso-envio');
        const botao = formulario.querySelector('button[type="submit"]');
        const chaveConfigurada = !formulario.elements.access_key.value.startsWith('COLE_');
        const emailValido = (valor) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(valor) && valor.length <= 254;

        const mostrarAviso = (texto, tipo) => {
            avisoEnvio.textContent = texto;
            avisoEnvio.className = 'aviso-envio ' + (tipo || '');
        };

        const mensagens = formulario.dataset;

        if (!chaveConfigurada) {
            botao.disabled = true;
            mostrarAviso(mensagens.msgConfig, 'erro');
        }

        campoEmail.addEventListener('input', () => {
            if (erroEmail.hidden || !emailValido(campoEmail.value.trim())) return;
            erroEmail.hidden = true;
            campoEmail.setAttribute('aria-invalid', 'false');
        });

        formulario.addEventListener('submit', async (evento) => {
            evento.preventDefault();
            const valor = campoEmail.value.trim();
            if (!emailValido(valor)) {
                erroEmail.hidden = false;
                campoEmail.setAttribute('aria-invalid', 'true');
                campoEmail.focus();
                return;
            }
            erroEmail.hidden = true;
            campoEmail.setAttribute('aria-invalid', 'false');

            botao.disabled = true;
            mostrarAviso(mensagens.msgEnviando, '');

            try {
                const resposta = await fetch(formulario.action, {
                    method: 'POST',
                    headers: { Accept: 'application/json' },
                    body: new FormData(formulario),
                });
                const dados = await resposta.json();
                if (dados.success) {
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
