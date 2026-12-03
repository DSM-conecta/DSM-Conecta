import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, NavLink, Navigate, Route, Routes, useLocation } from 'react-router-dom';

import '../css/style.css';
import '../css/index.css';
import '../css/form-contato.css';
import '../css/grade.css';
import '../css/sobre.css';
import '../css/admin.css';

const defaultGrade = [
  'Algoritmo e Lógica de Programação',
  'Modelagem de Banco de Dados',
  'Sistemas Operacionais e Redes de Computadores',
  'Design Digital',
  'Engenharia de Software I',
  'Desenvolvimento Web I',
  'Matemática para Computação',
];

async function enviarFormularioPublico(form, dados, setStatus, setErro) {
  setErro(false);
  setStatus('Enviando suas respostas…');
  try {
    const resposta = await fetch('/api/formularios', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dados),
    });
    const resultado = await resposta.json().catch(() => ({}));
    if (!resposta.ok) throw new Error(resultado.mensagem || 'Não foi possível enviar suas respostas.');
    form.reset();
    setStatus('Respostas enviadas. Obrigado pela participação!');
  } catch (error) {
    setErro(true);
    setStatus(error.message === 'Failed to fetch'
      ? 'Não foi possível conectar ao servidor. Tente novamente mais tarde.'
      : error.message);
  }
}

function Header({ admin = false }) {
  return (
    <header className={admin ? 'admin-site-header' : undefined}>
      <div className="cabecalho">
        <div className="instituicao"><h1>Fatec Zona Sul</h1><h2>Dom Paulo Evaristo Arns</h2></div>
        <div className="curso"><h2>Desenvolvimento de Software Multiplataforma</h2></div>
      </div>
      <nav aria-label={admin ? 'Navegação do painel' : 'Navegação principal'}>
        <NavLink to="/" end>Tela inicial</NavLink>
        <NavLink to="/grade">Grade curricular</NavLink>
        <NavLink to="/sobre">Sobre nós</NavLink>
        <NavLink to="/formulario">Formulário</NavLink>
        <NavLink to="/contato">Contato</NavLink>
        {admin ? <span aria-current="page">Painel ADM</span> : <NavLink to="/admin">Administração</NavLink>}
      </nav>
    </header>
  );
}

function useTelemetry() {
  const { pathname } = useLocation();
  useEffect(() => {
    if (pathname.startsWith('/admin')) return;
    const setores = { '/': 'inicio', '/grade': 'grade', '/sobre': 'sobre', '/formulario': 'form', '/contato': 'contato' };
    fetch('/api/telemetria', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        plataforma: 'Web',
        setor: setores[pathname] || 'inicio',
        data: new Date().toISOString(),
        hora: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      }),
    }).catch(() => {});
  }, [pathname]);
}

function Inicio() {
  useTelemetry();
  return (
    <>
      <Header />
      <main className="pagina-conteudo pagina-inicial">
        <section className="bloco-introducao" aria-labelledby="titulo-inicial">
          <p className="sobretitulo">Fatec Zona Sul · DSM</p>
          <h1 id="titulo-inicial">Tecnologia para transformar ideias em soluções</h1>
          <p>O curso de Desenvolvimento de Software Multiplataforma prepara profissionais para criar aplicações web, mobile e sistemas de software.</p>
        </section>
        <section className="apresentacao" aria-label="Apresentação do curso">
          <div className="texto-curso"><h2>Aprenda fazendo</h2><p>Durante a formação, os alunos estudam programação, banco de dados, desenvolvimento web, engenharia de software e outras tecnologias utilizadas no mercado. Projetos práticos ajudam a compreender as etapas de desenvolvimento e a criar soluções para diferentes necessidades.</p></div>
          <div className="imagem-fatec"><img src="/assets/imgs/Fatec_zona_sul.jpg" alt="Fachada da Fatec Zona Sul" /></div>
        </section>
        <section className="parcerias" aria-label="Parceiros da Fatec"><h2>Parceiros Fatec</h2></section>
      </main>
    </>
  );
}

function Grade() {
  useTelemetry();
  const [materias, setMaterias] = useState(defaultGrade);
  useEffect(() => {
    fetch('/api/painel/grade-atual')
      .then((resposta) => resposta.ok ? resposta.json() : null)
      .then((grade) => { if (grade?.texto) setMaterias(grade.texto.split('\n').filter(Boolean)); })
      .catch(() => {});
  }, []);
  return (
    <>
      <Header />
      <main className="pagina-conteudo">
        <section className="bloco-introducao" aria-labelledby="titulo-grade"><p className="sobretitulo">Formação em DSM</p><h1 id="titulo-grade">Grade curricular</h1><p>Conheça algumas disciplinas do curso e opções de preparação para o processo seletivo da Fatec.</p></section>
        <section className="grade" aria-label="Disciplinas e preparação para o vestibular">
          <div className="materias"><h2>Disciplinas do curso</h2><ul>{materias.map((materia) => <li key={materia}>{materia}</li>)}</ul></div>
          <div className="cursos-preparatorios"><h2>Preparação para o vestibular</h2><ul><li>Aprova Fatec</li><li>Vestec</li><li>Estratégia Vestibulares</li></ul></div>
        </section>
        <section className="cartao-formulario pesquisa-grade" aria-labelledby="titulo-pesquisa-grade">
          <div className="cabecalho-cartao">
            <span className="icone-cartao" aria-hidden="true">✓</span>
            <div><h2 id="titulo-pesquisa-grade">O que você achou da grade?</h2><p>Ajude a equipe a entender quais disciplinas e áreas despertam seu interesse.</p></div>
          </div>
          <FormularioGrade materias={materias} />
        </section>
      </main>
    </>
  );
}

function Sobre() {
  useTelemetry();
  return (
    <>
      <Header />
      <main className="pagina-conteudo">
        <section className="bloco-introducao" aria-labelledby="titulo-sobre"><p className="sobretitulo">DSM Conecta</p><h1 id="titulo-sobre">Sobre nós</h1><p>Somos a equipe por trás deste espaço, criado para apresentar o curso de Desenvolvimento de Software Multiplataforma da Fatec Zona Sul.</p></section>
        <section className="sobre" aria-label="Equipe do projeto">
          <div className="equipe"><h2>Nossa equipe</h2><ul><li>Lucas</li><li>Daniela</li><li>Emanuely</li><li>Vitória</li><li>Welber</li></ul></div>
          <div className="sobre-curso"><h2>Como contribuímos</h2><ul><li>Documentação</li><li>Programação</li><li>Organização e apoio</li><li>Desenvolvimento do projeto</li></ul></div>
        </section>
      </main>
    </>
  );
}

function Formulario() {
  useTelemetry();
  const [status, setStatus] = useState('');
  const [erro, setErro] = useState(false);
  async function enviar(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const respostas = Object.fromEntries(new FormData(form).entries());
    const mensagem = [
      `Interesse: ${respostas.assunto}`,
      `Como conheceu o curso: ${respostas.origem}`,
      `Pretende ingressar no DSM: ${respostas.ingresso}`,
      `Mensagem: ${respostas.mensagem}`,
    ].join('\n');
    await enviarFormularioPublico(form, {
      nome: respostas.nome,
      email: respostas.email,
      assunto: 'Interesse no curso',
      mensagem,
    }, setStatus, setErro);
  }
  return (
    <>
      <Header />
      <main className="pagina-conteudo">
        <section className="bloco-introducao" aria-labelledby="titulo-formulario"><p className="sobretitulo">DSM Conecta</p><h1 id="titulo-formulario">Vamos conversar?</h1><p>Quer saber mais sobre o curso de Desenvolvimento de Software Multiplataforma? Envie seus dados e sua dúvida. A equipe da Fatec Zona Sul poderá entrar em contato com você.</p></section>
        <section className="cartao-formulario" aria-labelledby="titulo-envio">
          <div className="cabecalho-cartao"><span className="icone-cartao" aria-hidden="true">✉</span><div><h2 id="titulo-envio">Fale com a gente</h2><p>Os campos marcados com * são obrigatórios.</p></div></div>
          <form onSubmit={enviar}>
            <div className="grade-campos">
              <label>Nome completo *<input name="nome" autoComplete="name" required maxLength="120" placeholder="Como podemos chamar você?" /></label>
              <label>E-mail *<input name="email" type="email" autoComplete="email" required maxLength="180" placeholder="voce@exemplo.com" /></label>
            </div>
            <label>Qual assunto mais interessa a você?<select name="assunto" required defaultValue=""><option value="" disabled>Selecione um assunto</option><option value="curso e disciplinas">Sobre o curso e as disciplinas</option><option value="vestibular">Vestibular e formas de ingresso</option><option value="projetos">Projetos e oportunidades</option><option value="outro">Outro assunto</option></select></label>
            <div className="grade-campos">
              <label>Como conheceu o curso?<select name="origem" required defaultValue=""><option value="" disabled>Selecione uma opção</option><option value="Pesquisa na internet">Pesquisa na internet</option><option value="Redes sociais">Redes sociais</option><option value="Indicação">Indicação</option><option value="Fatec">Fatec</option><option value="Outro">Outro</option></select></label>
              <label>Pretende ingressar no DSM?<select name="ingresso" required defaultValue=""><option value="" disabled>Selecione uma opção</option><option value="Sim">Sim</option><option value="Ainda estou avaliando">Ainda estou avaliando</option><option value="Não">Não</option></select></label>
            </div>
            <label>Sua dúvida ou comentário *<textarea name="mensagem" rows="5" required maxLength="1000" placeholder="Conte o que gostaria de saber sobre o curso" /></label>
            <div className="rodape-formulario"><p>Seus dados serão usados apenas para responder a esta mensagem.</p><button className="botao-primario" type="submit">Enviar respostas</button></div>
            <p className={`mensagem-formulario ${erro ? 'erro' : ''}`} role="status" aria-live="polite">{status}</p>
          </form>
        </section>
      </main>
    </>
  );
}

function FormularioGrade({ materias }) {
  const [status, setStatus] = useState('');
  const [erro, setErro] = useState(false);

  async function enviar(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const respostas = Object.fromEntries(new FormData(form).entries());
    const mensagem = [
      `Avaliação da grade: ${respostas.avaliacao}`,
      `Disciplina de maior interesse: ${respostas.disciplina}`,
      `Área profissional de interesse: ${respostas.area}`,
      `Comentário: ${respostas.comentario || 'Não informado'}`,
    ].join('\n');
    await enviarFormularioPublico(form, {
      nome: respostas.nome,
      email: respostas.email,
      assunto: 'Avaliação da grade curricular',
      mensagem,
    }, setStatus, setErro);
  }

  return (
    <form onSubmit={enviar}>
      <div className="grade-campos">
        <label>Nome completo *<input name="nome" autoComplete="name" required maxLength="120" placeholder="Seu nome" /></label>
        <label>E-mail *<input name="email" type="email" autoComplete="email" required maxLength="180" placeholder="voce@exemplo.com" /></label>
      </div>
      <label>O que achou das disciplinas apresentadas? *
        <select name="avaliacao" required defaultValue=""><option value="" disabled>Selecione uma avaliação</option><option value="Muito interessante">Muito interessante</option><option value="Interessante">Interessante</option><option value="Quero conhecer mais">Quero conhecer mais</option><option value="Não corresponde ao que procuro">Não corresponde ao que procuro</option></select>
      </label>
      <div className="grade-campos">
        <label>Qual disciplina mais chamou sua atenção? *
          <select name="disciplina" required defaultValue=""><option value="" disabled>Selecione uma disciplina</option>{materias.map((materia) => <option key={materia} value={materia}>{materia}</option>)}
          </select>
        </label>
        <label>Qual área profissional mais interessa a você? *
          <select name="area" required defaultValue=""><option value="" disabled>Selecione uma área</option><option value="Desenvolvimento web e mobile">Desenvolvimento web e mobile</option><option value="Banco de dados">Banco de dados</option><option value="Análise e engenharia de software">Análise e engenharia de software</option><option value="Redes e infraestrutura">Redes e infraestrutura</option><option value="Ainda não sei">Ainda não sei</option></select>
        </label>
      </div>
      <label>Quer deixar uma sugestão? <textarea name="comentario" rows="4" maxLength="700" placeholder="Conte o que gostaria de aprender ou saber melhor" /></label>
      <div className="rodape-formulario"><p>As respostas ajudam a entender o interesse pela grade curricular.</p><button className="botao-primario" type="submit">Enviar avaliação</button></div>
      <p className={`mensagem-formulario ${erro ? 'erro' : ''}`} role="status" aria-live="polite">{status}</p>
    </form>
  );
}

function Contato() {
  useTelemetry();
  return (
    <>
      <Header />
      <main className="pagina-conteudo pagina-contato">
        <section className="bloco-introducao" aria-labelledby="titulo-contato"><p className="sobretitulo">Estamos por aqui</p><h1 id="titulo-contato">Contato</h1><p>Fale com a Fatec Zona Sul ou visite o site oficial para encontrar informações sobre cursos, vestibular e serviços acadêmicos.</p></section>
        <section className="cartao-contato" aria-label="Informações de contato da Fatec Zona Sul">
          <div className="item-contato"><span className="icone-cartao" aria-hidden="true">⌖</span><div><h2>Endereço</h2><p>Rua Frederico Grotte, 322<br />Jardim São Luís, São Paulo – SP<br />CEP 05818-270</p><a href="https://www.google.com/maps/search/?api=1&query=Rua+Frederico+Grotte+322+Sao+Paulo" target="_blank" rel="noreferrer">Ver no mapa</a></div></div>
          <div className="item-contato"><span className="icone-cartao" aria-hidden="true">☎</span><div><h2>Telefone</h2><p><a href="tel:+551158518949">(11) 5851-8949</a></p><p className="nota-contato">Consulte o site oficial para confirmar horários de atendimento.</p></div></div>
          <div className="item-contato"><span className="icone-cartao" aria-hidden="true">↗</span><div><h2>Site oficial</h2><p>Notícias, serviços acadêmicos e informações institucionais.</p><a href="https://fateczonasul.edu.br/" target="_blank" rel="noreferrer">fateczonasul.edu.br</a></div></div>
          <div className="chamada-contato"><p>Quer falar sobre o curso de DSM?</p><NavLink className="botao-primario" to="/formulario">Enviar uma mensagem</NavLink></div>
        </section>
      </main>
    </>
  );
}

function Admin() {
  useTelemetry();
  const [token, setToken] = useState(() => sessionStorage.getItem('dsm-admin-token'));
  const [user, setUser] = useState(() => {
    try { return JSON.parse(sessionStorage.getItem('dsm-admin-user') || '{}'); } catch { return {}; }
  });
  const [loginStatus, setLoginStatus] = useState('');
  const [aba, setAba] = useState('visao-geral');
  const [stats, setStats] = useState({ total: 0, paginas: 0, setores: [] });
  const [formularios, setFormulario] = useState([]);
  const [gradeTexto, setGradeTexto] = useState(defaultGrade.join('\n'));
  const [historico, setHistorico] = useState([]);
  const [painelStatus, setPainelStatus] = useState('');

  async function api(url, options = {}) {
    const headers = { ...(options.headers || {}) };
    if (token) headers.Authorization = `Bearer ${token}`;
    if (options.body && !headers['Content-Type']) headers['Content-Type'] = 'application/json';
    const response = await fetch(url, { ...options, headers });
    if (response.status === 401) {
      sessionStorage.removeItem('dsm-admin-token');
      sessionStorage.removeItem('dsm-admin-user');
      setToken(null);
      setUser({});
      throw new Error('Sua sessão expirou. Entre novamente.');
    }
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.mensagem || 'Não foi possível carregar os dados.');
    return data;
  }

  async function carregarPainel() {
    setPainelStatus('');
    try {
      const [metricas, registrosGrade, respostas] = await Promise.all([
        api('/api/metricas/acessos'),
        api('/api/painel?setor=grade-curricular'),
        api('/api/formularios'),
      ]);
      const setores = metricas.porSetor || [];
      setStats({ total: setores.reduce((soma, item) => soma + item.total, 0), paginas: setores.length, setores });
      setFormulario(Array.isArray(respostas) ? respostas : []);
      const registros = Array.isArray(registrosGrade) ? registrosGrade : [];
      setHistorico(registros);
      if (registros[0]?.texto) setGradeTexto(registros[0].texto);
    } catch (error) {
      setPainelStatus(`${error.message} Confira se o servidor e o banco de dados estão disponíveis.`);
    }
  }

  useEffect(() => { if (token) carregarPainel(); }, [token]);

  async function entrar(event) {
    event.preventDefault();
    setLoginStatus('Verificando acesso…');
    const dados = Object.fromEntries(new FormData(event.currentTarget).entries());
    try {
      const response = await fetch('/api/administradores/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(dados),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.mensagem || 'E-mail ou senha inválidos.');
      sessionStorage.setItem('dsm-admin-token', result.token);
      sessionStorage.setItem('dsm-admin-user', JSON.stringify({ _id: result._id, nome: result.nome, email: result.email }));
      setToken(result.token);
      setUser(result);
      setLoginStatus('');
      event.currentTarget.reset();
    } catch (error) {
      setLoginStatus(error.message === 'Failed to fetch'
        ? 'Não foi possível conectar ao servidor. Abra o site pelo servidor da aplicação.'
        : error.message);
    }
  }

  function sair() {
    sessionStorage.removeItem('dsm-admin-token');
    sessionStorage.removeItem('dsm-admin-user');
    setToken(null);
    setUser({});
  }

  async function salvarGrade() {
    const texto = gradeTexto.split('\n').map((linha) => linha.trim()).filter(Boolean).join('\n');
    if (!texto) {
      setPainelStatus('Adicione pelo menos uma disciplina antes de salvar.');
      return;
    }
    try {
      await api('/api/painel', {
        method: 'POST',
        body: JSON.stringify({ setor: 'grade-curricular', texto, imagemUrl: '/assets/imgs/Fatec_zona_sul.jpg' }),
      });
      setPainelStatus('Grade publicada com sucesso.');
      await carregarPainel();
    } catch (error) {
      setPainelStatus(error.message);
    }
  }

  return (
    <>
      <Header admin />
      <main className="admin-container">
        {!token ? (
          <section className="login-card" aria-labelledby="titulo-login">
            <NavLink className="voltar-site" to="/">← Voltar ao site</NavLink>
            <div className="login-marca" aria-hidden="true">DSM</div>
            <p className="admin-eyebrow">Área restrita</p>
            <h1 id="titulo-login">Acesso administrativo</h1>
            <p className="login-intro">Entre com sua conta de administrador para gerenciar o conteúdo do site.</p>
            <form className="admin-form" onSubmit={entrar}>
              <label htmlFor="email-admin">E-mail</label>
              <input id="email-admin" name="email" type="email" autoComplete="username" required placeholder="admin@exemplo.com" />
              <label htmlFor="senha-admin">Senha</label>
              <input id="senha-admin" name="senha" type="password" autoComplete="current-password" required placeholder="Sua senha" />
              <button className="admin-button" type="submit">Entrar no painel</button>
              <p className="admin-feedback" role="status">{loginStatus}</p>
            </form>
            <p className="login-nota">As credenciais são gerenciadas pela equipe responsável pelo site.</p>
          </section>
        ) : (
          <section>
            <div className="painel-topo">
              <div>
                <p className="admin-eyebrow">Área administrativa</p>
                <h1>Painel de gestão</h1>
                <p className="painel-subtitulo">{user.nome ? `Olá, ${user.nome}. Aqui está o resumo do site.` : 'Gerencie o conteúdo e acompanhe a atividade do site.'}</p>
              </div>
              <button className="admin-button admin-button-secundario" type="button" onClick={sair}>Sair</button>
            </div>
            <nav className="abas-painel" aria-label="Seções do painel">
              {[['visao-geral', 'Visão geral'], ['grade', 'Grade curricular'], ['formularios', 'Respostas do formulário']].map(([id, label]) => (
                <button key={id} className={`aba-painel ${aba === id ? 'ativa' : ''}`} type="button" onClick={() => setAba(id)}>{label}</button>
              ))}
            </nav>

            {aba === 'visao-geral' && (
              <section className="conteudo-aba">
                <div className="secao-titulo"><div><h2>Acessos e navegação</h2><p>Visitas registradas nas páginas públicas deste site.</p></div><button className="texto-botao" type="button" onClick={carregarPainel}>Atualizar dados</button></div>
                <div className="cartoes-resumo">
                  <article className="cartao-resumo"><span>Total de acessos</span><strong>{stats.total.toLocaleString('pt-BR')}</strong><small>Registros de navegação</small></article>
                  <article className="cartao-resumo"><span>Páginas visitadas</span><strong>{stats.paginas.toLocaleString('pt-BR')}</strong><small>Com ao menos uma visita</small></article>
                  <article className="cartao-resumo"><span>Mensagens recebidas</span><strong>{formularios.length.toLocaleString('pt-BR')}</strong><small>Respostas ao formulário</small></article>
                </div>
                <article className="cartao-dados">
                  <div className="cartao-cabecalho"><div><h3>Acessos por página</h3><p>Distribuição das visitas registradas</p></div></div>
                  <div className="grafico-acessos">
                    {stats.setores.length ? [...stats.setores].sort((a, b) => b.total - a.total).map((item) => {
                      const maximo = Math.max(...stats.setores.map((valor) => valor.total));
                      return (
                        <div className="linha-grafico" key={item.chave}>
                          <span className="rotulo-grafico">{item.chave === 'inicio' ? 'Tela inicial' : item.chave?.replaceAll('-', ' ')}</span>
                          <div className="trilho-grafico"><div className="barra-grafico" style={{ width: `${Math.max(4, Math.round(item.total / maximo * 100))}%` }} /></div>
                          <span className="valor-grafico">{item.total}</span>
                        </div>
                      );
                    }) : <p className="estado-vazio">Ainda não há visitas registradas.</p>}
                  </div>
                </article>
              </section>
            )}

            {aba === 'grade' && (
              <section className="conteudo-aba">
                <div className="secao-titulo"><div><h2>Editar grade curricular</h2><p>Uma disciplina por linha. As alterações aparecem na página pública da grade.</p></div></div>
                <article className="cartao-dados editor-grade">
                  <label htmlFor="conteudo-grade">Disciplinas do curso</label>
                  <textarea id="conteudo-grade" rows="12" value={gradeTexto} onChange={(event) => setGradeTexto(event.target.value)} />
                  <div className="acoes-editor"><p>Ao salvar, uma nova versão da grade será publicada.</p><button className="admin-button" type="button" onClick={salvarGrade}>Salvar alterações</button></div>
                </article>
                <article className="cartao-dados historico-grade">
                  <div className="cartao-cabecalho"><h3>Últimas alterações</h3></div>
                  <div className="lista-historico">
                    {historico.length ? historico.slice(0, 5).map((item) => (
                      <div className="item-historico" key={item._id || item.createdAt}>
                        <strong>{item.texto?.split('\n').filter(Boolean).length || 0} disciplinas na grade</strong>
                        <time>{item.createdAt ? new Date(item.createdAt).toLocaleString('pt-BR') : 'Data indisponível'}</time>
                      </div>
                    )) : <p className="estado-vazio">Nenhuma alteração publicada ainda.</p>}
                  </div>
                </article>
              </section>
            )}

            {aba === 'formularios' && (
              <section className="conteudo-aba">
                <div className="secao-titulo"><div><h2>Respostas recebidas</h2><p>Mensagens enviadas pela página pública Formulário.</p></div><button className="texto-botao" type="button" onClick={carregarPainel}>Atualizar dados</button></div>
                <article className="cartao-dados">
                  <div className="cartao-cabecalho"><div><h3>Mensagens</h3><p>{formularios.length} mensagem(ns) recebida(s)</p></div></div>
                  <div className="lista-formularios">
                    {formularios.length ? formularios.map((item) => (
                      <article className="item-formulario" key={item._id || `${item.email}-${item.createdAt}`}>
                        <div className="item-formulario-topo">
                          <div><h4>{item.nome}</h4><div className="form-meta"><a href={`mailto:${item.email}`}>{item.email}</a><span>{item.assunto}</span></div></div>
                          <time>{item.createdAt ? new Date(item.createdAt).toLocaleString('pt-BR') : ''}</time>
                        </div>
                        <p>{item.mensagem}</p>
                      </article>
                    )) : <p className="estado-vazio">Nenhuma mensagem recebida até agora.</p>}
                  </div>
                </article>
              </section>
            )}
            <p className="painel-erro" role="status">{painelStatus}</p>
          </section>
        )}
      </main>
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Inicio />} />
        <Route path="/grade" element={<Grade />} />
        <Route path="/sobre" element={<Sobre />} />
        <Route path="/formulario" element={<Formulario />} />
        <Route path="/contato" element={<Contato />} />
        <Route path="/admin" element={<Admin />} />
        <Route path="/admin/admin.html" element={<Navigate to="/admin" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

createRoot(document.getElementById('root')).render(<React.StrictMode><App /></React.StrictMode>);
