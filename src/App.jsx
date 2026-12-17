import { useEffect, useMemo, useState } from 'react';

const exemplos = [
  { id: '00109003', nascimento: '2024-05-23', sexo: 'Macho', mae: '00108012' },
  { id: '00109002', nascimento: '2024-05-20', sexo: 'Fêmea', mae: '00108007' },
  { id: '00109001', nascimento: '2024-05-18', sexo: 'Macho', mae: '00108003' },
  { id: '00108012', nascimento: '2023-09-11', sexo: 'Fêmea', mae: '00107008' },
  { id: '00108007', nascimento: '2023-08-29', sexo: 'Fêmea', mae: '00107002' },
  { id: '00108003', nascimento: '2023-08-15', sexo: 'Macho', mae: '00107001' },
];

const WEATHER_URL = (latitude, longitude) =>
  `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,weather_code&timezone=America%2FSao_Paulo`;

function Icon({ children, className = '' }) {
  return <span aria-hidden="true" className={`material-icons ${className}`}>{children}</span>;
}

function App() {
  const [pagina, setPagina] = useState(() => new URLSearchParams(location.search).get('pagina') || 'resumo');//pagina
  const [animais, setAnimais] = useState(() => {//todos os animais cadastrados
    try {
      const salvos = JSON.parse(localStorage.getItem('animais') || '[]');
      return [...salvos, ...exemplos.filter((animal) => !salvos.some((salvo) => salvo.id === animal.id))];
    } catch {
      return exemplos;
    }
  });
  const [busca, setBusca] = useState(''); //campo de busca
  const [filtro, setFiltro] = useState('Todos'); //filtro
  const [clima, setClima] = useState(null); //dados clima
  const [erroClima, setErroClima] = useState(''); //erro clima
  const [carregandoClima, setCarregandoClima] = useState(true);//controla carregamento
  const [localClima, setLocalClima] = useState('São Carlos, SP');//local exibido
  const [sexo, setSexo] = useState('Macho');//sexo do formulario
  const [aviso, setAviso] = useState('');//aviso

  useEffect(() => { //adiciona ouvinte(voltar/avançar)
    const mudarPagina = () => setPagina(new URLSearchParams(location.search).get('pagina') || 'resumo');
    window.addEventListener('popstate', mudarPagina);
    return () => window.removeEventListener('popstate', mudarPagina);
  }, []);

  useEffect(() => {//qndo animais muda
    localStorage.setItem('animais', JSON.stringify(animais.filter((animal) => !exemplos.some((exemplo) => exemplo.id === animal.id))));
  }, [animais]);

  async function buscarClima(latitude = -22.0175, longitude = -47.8909, nome = 'São Carlos, SP') {
  setCarregandoClima(true);   // começa a carregar
  setErroClima('');           // limpa erros antigos
  setLocalClima(nome);        // define o nome do local na tela
    try {
      const resposta = await fetch(WEATHER_URL(latitude, longitude));
      if (!resposta.ok) throw new Error('Não foi possível consultar o clima agora.');
      const dados = await resposta.json();
      setClima(dados.current); // guarda os dados recebidos
    } catch {
      setErroClima('Clima indisponível. Confira sua conexão e tente novamente.');
    } finally {
      setCarregandoClima(false);
    }
  }

  useEffect(() => { buscarClima(); }, []);

  function navegar(destino) {
    setPagina(destino);
    const url = destino === 'resumo' ? location.pathname : `${location.pathname}?pagina=${destino}`;
    history.pushState({}, '', url);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function usarLocalizacao() {
    if (!navigator.geolocation) {
      setErroClima('Seu navegador não oferece geolocalização.');
      return;
    }
    setErroClima('Aguardando localização…');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => buscarClima(coords.latitude, coords.longitude, 'Sua localização'),
      () => setErroClima('Não foi possível obter sua localização. Verifique a permissão do navegador.'),
      { enableHighAccuracy: false, timeout: 10000 },
    );
  }

  function salvarAnimal(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const id = String(form.get('id')).trim();
    if (animais.some((animal) => animal.id === id)) {
      setAviso('Já existe um animal com esse ID.');
      return;
    }
    setAnimais((atuais) => [{ id, nascimento: form.get('nascimento'), mae: String(form.get('mae') || '').trim(), sexo }, ...atuais]);
    setAviso('Nascimento cadastrado com sucesso!');
    event.currentTarget.reset();
    setSexo('Macho');
    navegar('rebanho');
    window.setTimeout(() => setAviso(''), 3500);
  }

  const listaFiltrada = useMemo(() => animais.filter((animal) =>
    animal.id.toLowerCase().includes(busca.toLowerCase()) && (filtro === 'Todos' || animal.sexo === filtro)), [animais, busca, filtro]);

  const titulo = pagina === 'resumo' ? 'Resumo do rebanho' : pagina === 'novo' ? 'Cadastro de nascimento' : 'Rebanho';

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="?pagina=resumo" onClick={(event) => { event.preventDefault(); navegar('resumo'); }}>
          <span className="brand-mark"><Icon>agriculture</Icon></span><span>Vaquinha<span className="brand-light"> app</span></span>
        </a>
        <p className="nav-caption">FAZENDA</p>
        <nav className="nav-links" aria-label="Navegação principal">
          <NavLink icon="dashboard" label="Resumo" active={pagina === 'resumo'} onClick={() => navegar('resumo')} />
          <NavLink icon="pets" label="Rebanho" active={pagina === 'rebanho'} onClick={() => navegar('rebanho')} />
          <NavLink icon="add_circle" label="Novo nascimento" active={pagina === 'novo'} onClick={() => navegar('novo')} />
        </nav>
        <div className="sidebar-footer"><span className="avatar">P</span><span><b>Produtor rural</b><small>Fazenda Santa Clara</small></span></div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div><span className="eyebrow">FAZENDA SANTA CLARA</span><h1>{titulo}</h1></div>
          <div className="topbar-right"><span className="today"><Icon>calendar_today</Icon>{new Intl.DateTimeFormat('pt-BR', { dateStyle: 'long' }).format(new Date())}</span><span className="avatar">P</span></div>
        </header>

        {aviso && <div className="toast" role="status"><Icon>check_circle</Icon>{aviso}</div>}

        {pagina === 'resumo' && <section className="page-content">
          <div className="welcome-row"><div><h2>Olá, produtor <span>👋</span></h2><p>Acompanhe o que está acontecendo com a sua fazenda.</p></div><button className="button button-primary" onClick={() => navegar('novo')}><Icon>add</Icon>Novo nascimento</button></div>
          <div className="stats-grid">
            <Stat icon="pets" label="Animais no rebanho" value={animais.length} tone="green" detail="Cadastrados na fazenda" />
            <Stat icon="male" label="Machos" value={animais.filter((a) => a.sexo === 'Macho').length} tone="blue" detail="No rebanho atual" />
            <Stat icon="female" label="Fêmeas" value={animais.filter((a) => a.sexo === 'Fêmea').length} tone="orange" detail="No rebanho atual" />
            <Stat icon="child_friendly" label="Nascimentos recentes" value={animais.filter((a) => new Date(a.nascimento) > new Date(Date.now() - 30 * 86400000)).length} tone="purple" detail="Últimos 30 dias" />
          </div>
          <div className="dashboard-grid">
            <section className="panel weather-panel">
              <div className="panel-heading"><div><span className="section-kicker">CONDIÇÕES NA REGIÃO</span><h3>Clima na fazenda</h3></div><span className="weather-icon"><Icon>wb_sunny</Icon></span></div>
              <p className="weather-location"><Icon>place</Icon>{localClima}</p>
              {carregandoClima ? <p className="muted">Buscando condições atuais…</p> : clima ? <div className="weather-data"><strong>{Math.round(clima.temperature_2m)}°</strong><div><b>{weatherLabel(clima.weather_code)}</b><span>Umidade do ar: {clima.relative_humidity_2m}%</span></div></div> : null}
              {erroClima && <p className="inline-message" role="status">{erroClima}</p>}
              <div className="weather-actions"><button className="text-button" onClick={usarLocalizacao}><Icon>my_location</Icon>Usar minha localização</button><button className="icon-button" aria-label="Atualizar clima" onClick={() => buscarClima()}><Icon>refresh</Icon></button></div>
              <small className="source-note">Dados atuais via Open-Meteo</small>
            </section>
            <section className="panel herd-panel">
              <div className="panel-heading"><div><span className="section-kicker">VISÃO GERAL</span><h3>Composição do rebanho</h3></div><button className="text-button" onClick={() => navegar('rebanho')}>Ver rebanho <Icon>arrow_forward</Icon></button></div>
              <div className="herd-chart"><div className="donut" style={{ '--macho': `${animais.length ? animais.filter((a) => a.sexo === 'Macho').length / animais.length * 100 : 0}%` }}><div><b>{animais.length}</b><span>animais</span></div></div><div className="legend"><span><i className="legend-dot male-dot" />Machos <b>{animais.filter((a) => a.sexo === 'Macho').length}</b></span><span><i className="legend-dot female-dot" />Fêmeas <b>{animais.filter((a) => a.sexo === 'Fêmea').length}</b></span></div></div>
            </section>
          </div>
          <section className="panel recent-panel"><div className="panel-heading"><div><span className="section-kicker">ATIVIDADE</span><h3>Animais adicionados recentemente</h3></div><button className="text-button" onClick={() => navegar('rebanho')}>Ver todos <Icon>arrow_forward</Icon></button></div><AnimalList animals={animais.slice(0, 4)} /></section>
        </section>}

        {pagina === 'rebanho' && <section className="page-content">
          <div className="welcome-row"><div><h2>Seu rebanho</h2><p>Consulte e filtre os animais cadastrados.</p></div><button className="button button-primary" onClick={() => navegar('novo')}><Icon>add</Icon>Novo nascimento</button></div>
          <section className="panel herd-list-panel"><div className="list-toolbar"><label className="search-box"><Icon>search</Icon><input value={busca} onChange={(event) => setBusca(event.target.value)} placeholder="Buscar pelo ID do animal" /></label><div className="filter-group" aria-label="Filtrar por sexo">{['Todos', 'Macho', 'Fêmea'].map((opcao) => <button key={opcao} className={filtro === opcao ? 'filter active' : 'filter'} onClick={() => setFiltro(opcao)}>{opcao === 'Macho' ? 'Machos' : opcao === 'Fêmea' ? 'Fêmeas' : 'Todos'}</button>)}</div></div><div className="list-count">{listaFiltrada.length} {listaFiltrada.length === 1 ? 'animal encontrado' : 'animais encontrados'}</div><AnimalList animals={listaFiltrada} emptyMessage="Nenhum animal corresponde à sua busca." /></section>
        </section>}

        {pagina === 'novo' && <section className="page-content form-page"><div className="welcome-row"><div><h2>Registrar nascimento</h2><p>Adicione um novo animal ao rebanho da fazenda.</p></div></div><form className="panel animal-form" onSubmit={salvarAnimal}><div className="form-heading"><span className="form-icon"><Icon>child_friendly</Icon></span><div><h3>Dados do animal</h3><p>Preencha as informações do nascimento.</p></div></div><label>Data de nascimento<input name="nascimento" type="date" defaultValue={new Date().toISOString().slice(0, 10)} required /></label><div className="form-columns"><label>ID provisório<input name="id" type="text" placeholder="Ex.: 00109004" required maxLength="20" /></label><label>ID da mãe <span className="optional">(opcional)</span><input name="mae" type="text" placeholder="Ex.: 00108012" maxLength="20" /></label></div><fieldset><legend>Sexo do animal</legend><div className="sex-options"><button type="button" className={`sex-option ${sexo === 'Macho' ? 'selected' : ''}`} onClick={() => setSexo('Macho')}><Icon>male</Icon>Macho</button><button type="button" className={`sex-option ${sexo === 'Fêmea' ? 'selected' : ''}`} onClick={() => setSexo('Fêmea')}><Icon>female</Icon>Fêmea</button></div></fieldset><div className="form-actions"><button type="button" className="button button-quiet" onClick={() => navegar('rebanho')}>Cancelar</button><button type="submit" className="button button-primary"><Icon>check</Icon>Salvar animal</button></div></form></section>}
      </main>
      <nav className="mobile-nav" aria-label="Navegação principal"><NavLink icon="dashboard" label="Resumo" active={pagina === 'resumo'} onClick={() => navegar('resumo')} /><NavLink icon="pets" label="Rebanho" active={pagina === 'rebanho'} onClick={() => navegar('rebanho')} /><NavLink icon="add_circle" label="Cadastrar" active={pagina === 'novo'} onClick={() => navegar('novo')} /></nav>
    </div>
  );
}

function NavLink({ icon, label, active, onClick }) {
  return <button className={`nav-link ${active ? 'active' : ''}`} onClick={onClick}><Icon>{icon}</Icon><span>{label}</span></button>;
}

function Stat({ icon, label, value, tone, detail }) {
  return <article className="stat-card"><span className={`stat-icon ${tone}`}><Icon>{icon}</Icon></span><div><span className="stat-label">{label}</span><b className="stat-value">{value}</b><span className="stat-detail">{detail}</span></div></article>;
}

function AnimalList({ animals, emptyMessage = 'Cadastre o primeiro animal para começar.' }) {
  if (!animals.length) return <div className="empty-state"><Icon>search_off</Icon><p>{emptyMessage}</p></div>;
  return <div className="animal-list">{animals.map((animal) => <article className="animal-row" key={animal.id}><span className={`animal-avatar ${animal.sexo === 'Fêmea' ? 'female' : ''}`}><Icon>{animal.sexo === 'Fêmea' ? 'female' : 'male'}</Icon></span><div className="animal-primary"><b>Animal {animal.id}</b><span>{animal.sexo}{animal.mae ? ` · Mãe ${animal.mae}` : ''}</span></div><div className="animal-date"><span>Nascimento</span><b>{new Intl.DateTimeFormat('pt-BR').format(new Date(`${animal.nascimento}T12:00:00`))}</b></div><span className="animal-status"><i />No rebanho</span></article>)}</div>;
}

function weatherLabel(code) {
  if (code === 0) return 'Céu limpo';
  if ([1, 2, 3].includes(code)) return 'Parcialmente nublado';
  if ([45, 48].includes(code)) return 'Neblina';
  if ([51, 53, 55, 56, 57].includes(code)) return 'Garoa';
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return 'Chuva';
  if ([71, 73, 75, 77, 85, 86].includes(code)) return 'Neve';
  if ([95, 96, 99].includes(code)) return 'Trovoada';
  return 'Condição atual';
}

export default App;
