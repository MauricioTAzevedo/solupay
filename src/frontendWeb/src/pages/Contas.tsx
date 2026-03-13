import React, { useMemo, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Trash2, Plus, User as UserIcon, Ban } from "lucide-react";

const API_BASE = "http://localhost:3000";
const CONTAS_URL = `${API_BASE}/contas`;

/* ===== Tipos ===== */
type AccountType = "Conta Corrente" | "Poupança" | "Carteira" | "Outros";

type Account = {
  id: string;
  banco: string;
  tipo: AccountType;
  saldo: number;
  status?: "Ativa" | "Inativa" | "inativa" | "ativa";
  cadastro?: string;
  color: string;
};

type CurrentUser = {
  _id?: string;
  id?: string;
  userId?: string;
  nome?: string;
  name?: string;
  username?: string;
};

type Categoria = {
  _id: string;
  nomeCategoria: string;
  tipoCategoria: string;
};

/* ===== Maps / Consts ===== */
const TIPO_MAP_FROM_API: Record<number | string, AccountType> = {
  1: "Conta Corrente",
  2: "Poupança",
  3: "Carteira",
  4: "Outros",
  "Conta Corrente": "Conta Corrente",
  Poupança: "Poupança",
  Carteira: "Carteira",
  Outros: "Outros",
};

const TIPO_MAP_TO_API: Record<AccountType, number> = {
  "Conta Corrente": 1,
  "Poupança": 2,
  "Carteira": 3,
  "Outros": 4,
};

const COLORS = ["#0C1A2A", "#C62828", "#4CAF50"] as const;

/* ===== Helpers de cache de saldo ===== */
const saldoCacheKey = (accId: string, userId?: string | null) =>
  `saldo_cache_${accId}_${userId || "anon"}`;

function readSaldoCache(accId: string, userId?: string | null): number | null {
  try {
    const raw = localStorage.getItem(saldoCacheKey(accId, userId));
    if (raw == null) return null;
    const n = Number(raw);
    return Number.isFinite(n) ? Number(n.toFixed(2)) : null;
  } catch {
    return null;
  }
}

function writeSaldoCache(accId: string, userId: string | null | undefined, value: number) {
  try {
    localStorage.setItem(saldoCacheKey(accId, userId), String(Number(value.toFixed(2))));
  } catch {}
}

function clearSaldoCache(accId: string, userId?: string | null) {
  try {
    localStorage.removeItem(saldoCacheKey(accId, userId));
  } catch {}
}

/* ===== Utils ===== */
const toNumber = (v: unknown) => {
  if (typeof v === "number") return Number.isFinite(v) ? v : 0;
  if (typeof v === "string") {
    const n = Number(v.replace(/\./g, "").replace(",", "."));
    return Number.isFinite(n) ? n : 0;
  }
  if (typeof v === "object" && v && "$numberDecimal" in (v as any)) {
    const val = (v as any).$numberDecimal;
    const n = Number(val);
    return Number.isFinite(n) ? n : 0;
  }
  return 0;
};

const brl = (n: number) => {
  if (!Number.isFinite(n)) n = 0;
  try {
    return n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  } catch {
    return `R$ ${n.toFixed(2)}`;
  }
};

const genId = (p = "acc") => `${p}_${Math.random().toString(36).slice(2, 9)}`;

function headersAuth(token: string | null): HeadersInit {
  return token ? { Authorization: `Bearer ${token}` } : {};
}
function headersJson(token: string | null): HeadersInit {
  return token
    ? { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }
    : { "Content-Type": "application/json" };
}
function headersAuthWithUser(token: string | null, userId?: string | null): HeadersInit {
  const h: Record<string, string> = token ? { Authorization: `Bearer ${token}` } : {};
  if (userId) h["x-user-id"] = String(userId);
  return h;
}
async function safeJson(res: Response) {
  try {
    const ct = res.headers.get("content-type") || "";
    if (!ct.includes("application/json")) return null;
    return await res.json();
  } catch {
    return null;
  }
}

function normalizeAccountFromApi(raw: any): Omit<Account, "color"> {
  const saldoBruto =
    raw.saldo ??
    raw.saldoInicial ??
    raw.valor ??
    raw.saldoConta ??
    raw.saldo_atual ??
    raw.saldo_inicial ??
    raw?.conta?.saldo ??
    0;

  const tipoNormalizado =
    TIPO_MAP_FROM_API[raw.tipoConta ?? raw.tipo ?? raw.tipo_conta ?? "Conta Corrente"] ||
    "Conta Corrente";

  return {
    id: String(raw._id ?? raw.id ?? genId("acc")),
    banco: String(raw.banco ?? raw.nomeBanco ?? raw.instituicao ?? ""),
    tipo: tipoNormalizado,
    saldo: toNumber(saldoBruto),
    status: raw.status || "Ativa",
    cadastro: raw.cadastro ?? raw.createdAt ?? "",
  };
}

function preferSaldoDisplay(apiSaldo: number, cached: number | null): number {
  if (cached == null) return Number(apiSaldo.toFixed(2));
  if (!Number.isFinite(apiSaldo) || apiSaldo === 0) return cached;
  return Number(apiSaldo.toFixed(2));
}

/* ===== Componentes de UI ===== */
function Modal({ open, children, labelledBy }: { open: boolean; children: React.ReactNode; labelledBy: string }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-xl rounded-xl border border-[#E7ECF3] bg-white shadow-2xl" role="dialog" aria-labelledby={labelledBy}>
        {children}
      </div>
    </div>
  );
}

function AddAccountModal({ open, onClose, onSubmit }: { open: boolean; onClose: () => void; onSubmit: (a: { banco: string; tipo: AccountType; saldo: number }) => void }) {
  const [banco, setBanco] = useState("");
  const [tipo, setTipo] = useState<AccountType>("Conta Corrente");
  const [saldo, setSaldo] = useState<string>("0,00");

  useEffect(() => {
    if (!open) {
      setBanco("");
      setTipo("Conta Corrente");
      setSaldo("0,00");
    }
  }, [open]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!banco.trim()) return;
    onSubmit({ banco: banco.trim(), tipo, saldo: toNumber(saldo) });
  }

  return (
    <Modal open={open} labelledBy="add-title">
      <div className="flex items-center justify-between border-b border-[#E7ECF3] px-4 py-3">
        <h2 id="add-title" className="flex items-center gap-2 text-base font-bold text-[#0C1A2A]">
          <span className="grid h-7 w-7 place-items-center rounded-md bg-[#0C1A2A] text-white"><Plus size={16} /></span>
          Adicionar Conta
        </h2>
      </div>
      <form onSubmit={handleSubmit} className="flex flex-col gap-3 px-4 py-4">
        <label className="flex flex-col gap-1">
          <span className="text-sm">Banco</span>
          <input className="h-10 rounded-lg border border-[#E7ECF3] px-3 text-sm outline-none focus:ring-2 focus:ring-[#0C1A2A]/30" placeholder="Ex: Nubank" value={banco} onChange={(e) => setBanco(e.target.value)} />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-sm">Tipo da Conta</span>
          <select className="h-10 rounded-lg border border-[#E7ECF3] px-3 text-sm outline-none focus:ring-2 focus:ring-[#0C1A2A]/30" value={tipo} onChange={(e) => setTipo(e.target.value as AccountType)}>
            <option>Conta Corrente</option>
            <option>Poupança</option>
            <option>Carteira</option>
            <option>Outros</option>
          </select>
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-sm">Saldo inicial</span>
          <input inputMode="decimal" className="h-10 rounded-lg border border-[#E7ECF3] px-3 text-sm outline-none focus:ring-2 focus:ring-[#0C1A2A]/30" value={saldo} onChange={(e) => setSaldo(e.target.value)} placeholder="0,00" />
        </label>
        <div className="flex flex-wrap justify-end gap-2 pt-1">
          <button type="button" onClick={onClose} className="h-10 min-w-[110px] rounded-xl border border-[#0C1A2A] px-4 text-sm font-semibold text-[#0C1A2A] hover:bg-slate-50">Cancelar</button>
          <button type="submit" className="h-10 min-w-[110px] rounded-xl border border-[#13263f] bg-[#0C1A2A] px-4 text-sm font-semibold text-white hover:brightness-110">Adicionar</button>
        </div>
      </form>
    </Modal>
  );
}

function ConfirmDeleteModal({ open, account, onCancel, onConfirm }: { open: boolean; account: Account | null; onCancel: () => void; onConfirm: () => void }) {
  if (!open || !account) return null;
  return (
    <Modal open={open} labelledBy="del-title">
      <div className="flex items-center justify-between border-b border-[#E7ECF3] px-4 py-3">
        <div className="flex items-center gap-2 text-[#0C1A2A]">
          <span className="h-5 w-5 rounded-full" style={{ backgroundColor: account.color }} />
          <strong className="text-sm">{account.banco}</strong>
        </div>
        <Trash2 size={18} className="text-[#0C1A2A]" />
      </div>
      <div className="px-4 py-4"><p className="m-0 text-sm">Tem certeza que deseja <strong>excluir permanentemente</strong> esta conta?</p></div>
      <div className="flex flex-wrap justify-end gap-2 px-4 pb-4">
        <button onClick={onCancel} className="h-10 min-w-[110px] rounded-xl border border-[#0C1A2A] px-4 text-sm font-semibold text-[#0C1A2A] hover:bg-slate-50">Cancelar</button>
        <button onClick={onConfirm} className="h-10 min-w-[110px] rounded-xl border border-[#a81818] bg-[#C62828] px-4 text-sm font-semibold text-white hover:brightness-110">Excluir</button>
      </div>
    </Modal>
  );
}

function ConfirmInactivateModal({ open, account, onCancel, onConfirm }: { open: boolean; account: Account | null; onCancel: () => void; onConfirm: () => void }) {
    if (!open || !account) return null;
    return (
      <Modal open={open} labelledBy="inact-title">
        <div className="flex items-center justify-between border-b border-[#E7ECF3] px-4 py-3">
          <div className="flex items-center gap-2 text-[#0C1A2A]">
            <span className="h-5 w-5 rounded-full" style={{ backgroundColor: account.color }} />
            <strong className="text-sm">{account.banco}</strong>
          </div>
          <Ban size={18} className="text-orange-600" />
        </div>
        <div className="px-4 py-4">
          <p className="m-0 text-sm">
            Deseja <strong>INATIVAR</strong> esta conta?<br/>
            Ela ficará oculta da lista, mas o histórico será mantido.
          </p>
        </div>
        <div className="flex flex-wrap justify-end gap-2 px-4 pb-4">
          <button onClick={onCancel} className="h-10 min-w-[110px] rounded-xl border border-[#0C1A2A] px-4 text-sm font-semibold text-[#0C1A2A] hover:bg-slate-50">Cancelar</button>
          <button onClick={onConfirm} className="h-10 min-w-[110px] rounded-xl border border-orange-600 bg-orange-500 px-4 text-sm font-semibold text-white hover:brightness-110">Inativar</button>
        </div>
      </Modal>
    );
}

/* ================= Página: Contas (Lista) ================= */
export default function Contas() {
  const navigate = useNavigate();
  const [userName, setUserName] = useState("Nome Usuário");
  const [userId, setUserId] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [query, setQuery] = useState("");
  const [addOpen, setAddOpen] = useState(false);
  const [delOpen, setDelOpen] = useState(false);
  const [inactivateOpen, setInactivateOpen] = useState(false);
  const [selected, setSelected] = useState<Account | null>(null);
  const [categorias, setCategorias] = useState<Categoria[]>([]);

  useEffect(() => {
    try {
      const rawUser = localStorage.getItem("user");
      const savedToken = localStorage.getItem("token");
      if (savedToken) setToken(savedToken);
      if (rawUser) {
        const parsed: CurrentUser = JSON.parse(rawUser);
        setUserName(parsed?.nome || parsed?.name || "Nome Usuário");
        const possibleId = parsed?._id || parsed?.id || parsed?.userId;
        if (possibleId) setUserId(String(possibleId));
      }
    } catch (err) { console.error(err); }
  }, []);

  function hydrateSaldosWithCache(list: Account[]): Account[] {
    return list.map((acc) => {
      const cached = readSaldoCache(acc.id, userId);
      const show = preferSaldoDisplay(acc.saldo, cached);
      if (cached == null && Number.isFinite(acc.saldo)) writeSaldoCache(acc.id, userId, acc.saldo);
      return { ...acc, saldo: show };
    });
  }

  /* Carregar contas */
  useEffect(() => {
    if (!token) return;
    fetch(CONTAS_URL, { method: "GET", headers: headersAuth(token) })
      .then(async (res) => {
        const data = await safeJson(res);
        const rawList: any[] = Array.isArray(data) ? data : data?.contas || [];
        const base: Account[] = rawList.map((item, idx) => {
          const norm = normalizeAccountFromApi(item);
          return { ...norm, color: COLORS[idx % COLORS.length] };
        });
        setAccounts(hydrateSaldosWithCache(base));
      })
      .catch((err) => console.error(err));
  }, [token, userId]);

  /* Listener de Storage */
  useEffect(() => {
    function onStorage(e: StorageEvent) {
      if (e.key && e.key.startsWith("saldo_cache_")) setAccounts((prev) => hydrateSaldosWithCache(prev));
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [userId]);

  /* Carregar categorias */
  useEffect(() => {
    if (!token || !userId) return;
    const headers = headersAuthWithUser(token, userId);
    const urls = [`${API_BASE}/categorias`]; 
    (async () => {
        try {
          const res = await fetch(urls[0], { headers });
          const data = await safeJson(res);
          if (res.ok && data && Array.isArray(data)) {
             const norm = data.map((x: any) => ({
                _id: String(x._id || x.id),
                nomeCategoria: x.nomeCategoria || x.nome,
                tipoCategoria: x.tipoCategoria || x.tipo
             }));
             setCategorias(norm);
          }
        } catch {}
    })();
  }, [token, userId]);

  const filtered = useMemo(() => {
    if (!query.trim()) return accounts;
    const q = query.toLowerCase();
    return accounts.filter(a => a.banco.toLowerCase().includes(q) || a.tipo.toLowerCase().includes(q) || brl(a.saldo).toLowerCase().includes(q));
  }, [accounts, query]);

  function openDelete(acc: Account) { setSelected(acc); setDelOpen(true); }
  function openInactivate(acc: Account) { setSelected(acc); setInactivateOpen(true); }
  
  async function confirmDelete() {
    if (!selected) return;
    const idToDelete = selected.id;
    setDelOpen(false); setSelected(null);
    try {
      const res = await fetch(`${CONTAS_URL}/${idToDelete}`, { method: "DELETE", headers: headersAuth(token) });
      if (!res.ok) { alert("Não foi possível excluir no servidor."); return; }
      setAccounts(prev => prev.filter(x => x.id !== idToDelete));
      clearSaldoCache(idToDelete, userId);
    } catch { alert("Erro de rede ao excluir conta."); }
  }

  async function confirmInactivate() {
    if (!selected) return;
    const idToInactivate = selected.id;
    setInactivateOpen(false); 
    setSelected(null);
    
    try {
      const res = await fetch(`${CONTAS_URL}/${idToInactivate}/inativar`, { 
          method: "PATCH", 
          // CORREÇÃO 1: Usar headersJson para incluir Content-Type
          headers: headersJson(token),
          // CORREÇÃO 2: Enviar um objeto vazio é uma boa prática em PATCH
          body: JSON.stringify({})
      });

      if (!res.ok) { 
        // Log para ver o erro real no console do navegador (F12)
        const errText = await res.text();
        console.error("Erro API Inativar:", res.status, errText);
        alert("Erro ao inativar conta. Verifique o console."); 
        return; 
      }
      
      setAccounts(prev => prev.map(x => 
        x.id === idToInactivate ? { ...x, status: "Inativa" } : x
      ));
    } catch (err) { 
        console.error(err);
        alert("Erro de rede ao inativar conta."); 
    }
  }

  async function addAccount(a: { banco: string; tipo: AccountType; saldo: number }) {
    const storedUserStr = localStorage.getItem("user");
    const storedToken = localStorage.getItem("token");
    let currentId = userId;
    if (!currentId && storedUserStr) {
        try {
            // USO DO CurrentUser AQUI TAMBÉM
            const parsed: CurrentUser = JSON.parse(storedUserStr);
            currentId = parsed._id || parsed.id || parsed.userId;
        } catch {}
    }

    if (!currentId || !storedToken) {
      alert("Erro: Sessão inválida. Faça login novamente.");
      return;
    }

    try {
      const res = await fetch(CONTAS_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Authorization": `Bearer ${storedToken}` },
        body: JSON.stringify({
          _idUsuario: currentId,
          banco: a.banco,
          tipoConta: TIPO_MAP_TO_API[a.tipo],
          saldo: a.saldo,
          status: "Ativa",
        }),
      });

      if (!res.ok) throw new Error("Erro ao criar conta.");
      const data = await res.json();
      const createdRaw: any = data?.conta ?? data ?? {};
      const normBase = normalizeAccountFromApi(createdRaw);
      const color = COLORS[accounts.length % COLORS.length];
      
      writeSaldoCache(normBase.id, currentId, a.saldo);
      const novaConta: Account = { ...normBase, color, saldo: a.saldo };
      setAccounts((prev) => [novaConta, ...prev]);
      setAddOpen(false);
    } catch (err) {
      console.error(err);
      alert("Não foi possível criar a conta.");
    }
  }

  function openDetails(acc: Account) {
    writeSaldoCache(acc.id, userId, acc.saldo);
    navigate(`/contas/${acc.id}`, { state: { account: acc, categorias } });
  }

  return (
    <section className="relative mx-auto w-full max-w-[1120px] px-4 pb-24 pt-4 md:px-6 md:pb-28">
      <header className="mb-3 flex flex-col items-start justify-between gap-2 sm:mb-4 sm:flex-row sm:items-center">
        <h1 className="m-0 text-[clamp(20px,2.4vw,28px)] tracking-[0.2px]">Contas Bancárias</h1>
        <div className="flex items-center gap-2 rounded-full bg-[#0C1A2A] px-4 py-2 text-[clamp(12px,1.6vw,14px)] font-semibold text-white">
          <UserIcon size={18} className="text-white" />
          <span className="truncate max-w-[140px] sm:max-w-[200px]">{userName}</span>
        </div>
      </header>

      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div className="order-1 flex gap-3">
          {COLORS.map((c) => <span key={c} className="h-[18px] w-[18px] rounded-full shadow-[inset_0_0_0_2px_rgba(0,0,0,.05)]" style={{ backgroundColor: c }} />)}
        </div>
        <div className="order-2 w-full max-w-[420px] sm:w-auto sm:flex-1 relative">
          <input className="h-10 w-full rounded-[10px] border border-[#E7ECF3] px-3 pr-10 text-sm outline-none focus:ring-2 focus:ring-[#0C1A2A]/30" placeholder="Buscar contas…" value={query} onChange={(e) => setQuery(e.target.value)} />
          <Search size={18} className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[#0C1A2A] opacity-80" />
        </div>
      </div>

      <div className="mt-1 flex flex-col gap-2.5">
        {filtered.map((acc) => {
          const isInativa = acc.status?.toLowerCase() === "inativa";
          
          return (
            <div 
              key={acc.id} 
              className={`grid grid-cols-1 items-center gap-3 rounded-xl border border-[#E7ECF3] bg-[#F4F6FA] p-3 md:grid-cols-[1fr_auto] md:p-3.5 transition-opacity ${isInativa ? 'opacity-60 grayscale' : ''}`}
            >
              <div className="flex min-w-0 items-center gap-3">
                <span className="h-[22px] w-[22px] flex-none rounded-full shadow-[inset_0_0_0_2px_rgba(0,0,0,.06)]" style={{ backgroundColor: acc.color }} />
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <div className="text-[clamp(14px,1.8vw,16px)] font-semibold">{acc.banco}</div>
                    {isInativa && <span className="text-xs font-bold text-red-600 border border-red-200 bg-red-50 px-1.5 py-0.5 rounded">(Inativa)</span>}
                  </div>
                  <div className="truncate text-[12px] text-[#5b6472]">{acc.tipo} • {brl(acc.saldo)}</div>
                </div>
              </div>
              <div className="flex items-center justify-end gap-2">
                <button className="grid h-9 w-9 place-items-center rounded-[10px] border border-[#E7ECF3] bg-white text-[#0C1A2A] hover:bg-slate-50" onClick={() => openDetails(acc)} title="Detalhes"><Search size={18} /></button>
                
                {!isInativa && (
                  <button className="grid h-9 w-9 place-items-center rounded-[10px] border border-[#E7ECF3] bg-white text-orange-600 hover:bg-orange-50" onClick={() => openInactivate(acc)} title="Inativar"><Ban size={18} /></button>
                )}

                <button className="grid h-9 w-9 place-items-center rounded-[10px] border border-[#E7ECF3] bg-white text-[#0C1A2A] hover:bg-slate-50" onClick={() => openDelete(acc)} title="Excluir Definitivamente"><Trash2 size={18} /></button>
              </div>
            </div>
          );
        })}
        
        {filtered.length === 0 && (
          <div className="rounded-xl border border-dashed border-[#E7ECF3] bg-[#F4F6FA] p-6 text-center text-sm text-[#5b6472]">Nenhuma conta cadastrada ainda.<br />Clique no botão "+" para adicionar.</div>
        )}
      </div>

      <button onClick={() => setAddOpen(true)} className="fixed bottom-4 right-4 grid h-12 w-12 place-items-center rounded-xl border border-[#13263f] bg-[#0C1A2A] text-white shadow-xl hover:brightness-110 md:h-[46px] md:w-[46px]">
        <Plus size={20} />
      </button>

      <AddAccountModal open={addOpen} onClose={() => setAddOpen(false)} onSubmit={addAccount} />
      <ConfirmDeleteModal open={delOpen} account={selected} onCancel={() => { setDelOpen(false); setSelected(null); }} onConfirm={confirmDelete} />
      <ConfirmInactivateModal open={inactivateOpen} account={selected} onCancel={() => { setInactivateOpen(false); setSelected(null); }} onConfirm={confirmInactivate} />
    </section>
  );
}