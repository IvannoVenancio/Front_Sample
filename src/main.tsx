import React from 'react';
import ReactDOM from 'react-dom/client';
import { Home, List, LogIn, LogOut, Plus, ShieldCheck, UserRound } from 'lucide-react';
import { authService, pessoasService, type Pessoa, type Usuario } from './services/api';
import './styles.css';

type Tela = 'login' | 'geral' | 'cadastro' | 'lista';

function App() {
  const [usuario, setUsuario] = React.useState<Usuario | null>(() => authService.getSession());
  const [tela, setTela] = React.useState<Tela>(() => {
    const usuarioSalvo = authService.getSession();

    if (!usuarioSalvo) {
      return 'login';
    }

    return usuarioSalvo.groups.includes('/admin') ? 'cadastro' : 'geral';
  });
  const isAdministrador = usuario?.groups.includes('/admin') ?? false; // Permite ativar os botões de administração apenas para usuários do grupo /admin.
  const isGeral = usuario?.groups.includes('/geral') ?? false;

  function entrar(usuarioLogado: Usuario) {
    setUsuario(usuarioLogado);
    const temPermissaoAdmin = usuarioLogado.groups.includes('/admin');
    setTela(temPermissaoAdmin ? 'cadastro' : 'geral');
  }

  function sair() {
    authService.logout();
    setUsuario(null);
    setTela('login');
  }

  return (
    <main className="min-h-screen bg-zinc-50 text-zinc-950">
      <div className="mx-auto flex min-h-screen w-full max-w-5xl flex-col px-4 py-6 sm:px-6 lg:px-8">
        <header className="mb-8 flex flex-col gap-4 border-b border-zinc-200 pb-5 sm:flex-row sm:items-center sm:justify-between">
          <button
            className="flex w-fit items-center gap-3 text-left"
            type="button"
            onClick={() => setTela(usuario ? (isAdministrador ? 'cadastro' : 'geral') : 'login')}
          >
            <span className="grid size-11 place-items-center rounded bg-emerald-600 text-white">
              <UserRound size={22} aria-hidden="true" />
            </span>
            <span>
              <span className="block text-lg font-semibold">Gestão de Pessoas</span>
              <span className="block text-sm text-zinc-500">API: localhost:5000</span>
            </span>
          </button>

          <nav className="flex flex-wrap gap-2">
            {!usuario && (
              <NavButton active={tela === 'login'} icon={<LogIn size={18} />} onClick={() => setTela('login')}>
                Login
              </NavButton>
            )}
            {usuario && isGeral && !isAdministrador && (
              <NavButton active={tela === 'geral'} icon={<Home size={18} />} onClick={() => setTela('geral')}>
                Geral
              </NavButton>
            )}
            {usuario && (
              <>
                <NavButton
                  active={tela === 'cadastro'}
                  disabled={!isAdministrador} // Permite clicar no botão Cadastro somente quando o usuário é administrador.
                  icon={<Plus size={18} />}
                  onClick={() => setTela('cadastro')}
                >
                  Cadastro
                </NavButton>
                <NavButton
                  active={tela === 'lista'}
                  disabled={!isAdministrador} // Permite clicar no botão Pessoas somente quando o usuário é administrador.
                  icon={<List size={18} />}
                  onClick={() => setTela('lista')}
                >
                  Pessoas
                </NavButton>
                <NavButton active={false} icon={<LogOut size={18} />} onClick={sair}>
                  Sair
                </NavButton>
              </>
            )}
          </nav>
        </header>

        {tela === 'login' && <Login onLogin={entrar} />}
        {tela === 'geral' && <PaginaGeral usuario={usuario} />}
        {tela === 'cadastro' && <Cadastro canSave={isAdministrador} onSaved={() => setTela('lista')} />}
        {tela === 'lista' && <Lista canRefresh={isAdministrador} />}
      </div>
    </main>
  );
}

function NavButton({
  active,
  children,
  disabled,
  icon,
  onClick,
}: {
  active: boolean;
  children: React.ReactNode;
  disabled?: boolean;
  icon: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      className={`inline-flex h-10 items-center gap-2 rounded border px-3 text-sm font-medium transition ${
        active
          ? 'border-emerald-600 bg-emerald-600 text-white'
          : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 hover:bg-zinc-100'
      } disabled:cursor-not-allowed disabled:opacity-45`}
      type="button"
      disabled={disabled}
      onClick={onClick}
    >
      {icon}
      {children}
    </button>
  );
}

function Login({ onLogin }: { onLogin: (usuario: Usuario) => void }) {
  const [username, setUsername] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [erro, setErro] = React.useState('');
  const [carregando, setCarregando] = React.useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setErro('');
    setCarregando(true);

    try {
      const usuario = await authService.login({ username, password });
      onLogin(usuario);
    } catch (error) {
      setErro(error instanceof Error ? error.message : 'Não foi possível fazer login');
    } finally {
      setCarregando(false);
    }
  }

  return (
    <section className="mx-auto w-full max-w-md">
      <div className="rounded border border-zinc-200 bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded bg-emerald-100 text-emerald-700">
            <Home size={20} aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-xl font-semibold">Login</h1>
            <p className="text-sm text-zinc-500">Entre para cadastrar e consultar pessoas.</p>
          </div>
        </div>

        <form className="space-y-4" onSubmit={submit}>
          <Field label="Username">
            <input
              className="input"
              type="text"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              required
            />
          </Field>
          <Field label="Senha">
            <input
              className="input"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </Field>

          {erro && <p className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}

          <button className="btn-primary w-full" type="submit" disabled={carregando}>
            {carregando ? 'Entrando...' : 'Entrar'}
          </button>
        </form>
      </div>
    </section>
  );
}

function PaginaGeral({ usuario }: { usuario: Usuario | null }) {
  return (
    <section className="mx-auto w-full max-w-xl rounded border border-zinc-200 bg-white p-6 shadow-sm">
      <div className="mb-4 flex items-center gap-3">
        <span className="grid size-10 place-items-center rounded bg-sky-100 text-sky-700">
          <UserRound size={20} aria-hidden="true" />
        </span>
        <div>
          <h1 className="text-xl font-semibold">user geral</h1>
          <p className="text-sm text-zinc-500">{usuario?.name}</p>
        </div>
      </div>
      <p className="text-sm text-zinc-600">Esta é a página normal para usuários do grupo /geral.</p>
    </section>
  );
}

function Cadastro({ canSave, onSaved }: { canSave: boolean; onSaved: () => void }) {
  const [nome, setNome] = React.useState('');
  const [morada, setMorada] = React.useState('');
  const [erro, setErro] = React.useState('');
  const [carregando, setCarregando] = React.useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!canSave) {
      return;
    }

    setErro('');
    setCarregando(true);

    try {
      await pessoasService.criar({ nome, morada });
      setNome('');
      setMorada('');
      onSaved();
    } catch (error) {
      setErro(error instanceof Error ? error.message : 'Não foi possível cadastrar a pessoa');
    } finally {
      setCarregando(false);
    }
  }

  return (
    <section className="mx-auto w-full max-w-xl">
      <div className="rounded border border-zinc-200 bg-white p-6 shadow-sm">
        <div className="mb-6 flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded bg-emerald-100 text-emerald-700">
            <ShieldCheck size={20} aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-xl font-semibold">Área do administrador</h1>
            <p className="text-sm text-zinc-500">Cadastrar pessoa com nome e morada.</p>
          </div>
        </div>

        <form className="space-y-4" onSubmit={submit}>
          <Field label="Nome">
            <input className="input" value={nome} onChange={(event) => setNome(event.target.value)} required />
          </Field>
          <Field label="Morada">
            <input className="input" value={morada} onChange={(event) => setMorada(event.target.value)} required />
          </Field>

          {erro && <p className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}

          <div className="flex flex-col gap-2 sm:flex-row">
            <button className="btn-primary" type="submit" disabled={carregando || !canSave}>
              {carregando ? 'Salvando...' : 'Salvar'}
            </button>
            <button className="btn-secondary" type="button" onClick={onSaved} disabled={!canSave}>
              Ver lista
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}

function Lista({ canRefresh }: { canRefresh: boolean }) {
  const [pessoas, setPessoas] = React.useState<Pessoa[]>([]);
  const [erro, setErro] = React.useState('');
  const [carregando, setCarregando] = React.useState(true);

  async function carregar() {
    if (!canRefresh) {
      return;
    }

    setErro('');
    setCarregando(true);

    try {
      const data = await pessoasService.listar();
      setPessoas(data);
    } catch (error) {
      setErro(error instanceof Error ? error.message : 'Não foi possível carregar as pessoas');
    } finally {
      setCarregando(false);
    }
  }

  React.useEffect(() => {
    void carregar();
  }, [canRefresh]);

  return (
    <section className="w-full">
      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold">Pessoas</h1>
          <p className="text-sm text-zinc-500">Lista carregada da sua API.</p>
        </div>
        <button className="btn-secondary" type="button" onClick={carregar} disabled={!canRefresh}>
          Atualizar
        </button>
      </div>

      {erro && <p className="mb-4 rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{erro}</p>}

      <div className="overflow-hidden rounded border border-zinc-200 bg-white shadow-sm">
        <table className="w-full border-collapse text-left text-sm">
          <thead className="bg-zinc-100 text-zinc-600">
            <tr>
              <th className="px-4 py-3 font-semibold">Nome</th>
              <th className="px-4 py-3 font-semibold">Morada</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-200">
            {carregando && (
              <tr>
                <td className="px-4 py-5 text-zinc-500" colSpan={2}>
                  Carregando...
                </td>
              </tr>
            )}
            {!carregando && pessoas.length === 0 && (
              <tr>
                <td className="px-4 py-5 text-zinc-500" colSpan={2}>
                  Nenhuma pessoa cadastrada.
                </td>
              </tr>
            )}
            {!carregando &&
              pessoas.map((pessoa, index) => (
                <tr key={pessoa.id ?? `${pessoa.nome}-${index}`} className="hover:bg-zinc-50">
                  <td className="px-4 py-3 font-medium text-zinc-900">{pessoa.nome}</td>
                  <td className="px-4 py-3 text-zinc-600">{pessoa.morada}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function Field({ children, label }: { children: React.ReactNode; label: string }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-medium text-zinc-700">{label}</span>
      {children}
    </label>
  );
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
