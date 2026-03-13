import React from "react";
import { useLocation, useParams, useNavigate } from "react-router-dom";
import { Pencil, Trash2, Plus, ArrowLeft } from "lucide-react";

/* ================= Tipos ================= */
type AccountType = "Conta Corrente" | "Poupança" | "Carteira" | "Outros";

type Account = {
  id: string;
  banco: string;
  instituicao?: string;
  tipo: AccountType;
  saldo: number;
  status?: "Ativa" | "Inativa";
  cadastro?: string;
  color: string;
};

type TransactionType = "RECEITA" | "DESPESA";

type Transaction = {
  id: string;
  tipo: TransactionType;
  titulo: string;
  valor: number;
  data: Date;
  categoria?: string; // label
};

/* qual modal de adicionar está aberto */
type AddActionType = "RECEITA" | "DESPESA" | "TRANSFERENCIA" | "INVESTIMENTO";
type AddModalType = AddActionType | "MENU" | null;

/* ================= Categorias ================= */
type Category = { id: string; nome: string; tipo?: string };

type ApiCategoryLike = Partial<{
  _id: string;
  id: string;
  nomeCategoria: string;
  tipoCategoria: string;
  nome: string;
  name: string;
  tipo: string;
}>;

/* ================= Tipos de Investimento (Novos) ================= */
type InvestimentoType = "CDB" | "LCI" | "LCA" | "TESOURO" | "FUNDO" | "OUTROS";

type Investimento = {
  id: string;
  objetivo: string;
  tipo: InvestimentoType;
  valor: number;
  rendimento: number;
  vencimento: Date;
  dataAplicacao: Date;
  status: "Ativo" | "Inativo";
};

/* ================= Constantes / Utils = ================= */
const RED = "#C62828"; // despesa
const GREEN = "#2E7D32"; // receita
const INK = "#0C1A2A";

const API_BASE = "http://localhost:3000";

const brl = (n: number) => {
  try {
    return n.toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    });
  } catch {
    return `R$ ${n.toFixed(2)}`;
  }
};

const dstr = (d: Date) => {
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yy = String(d.getFullYear()).slice(2);
  return `${dd}/${mm}/${yy}`;
};

const cid = (p = "id") => `${p}_${Math.random().toString(36).slice(2, 9)}`;

/* ================= Safe localStorage / Headers = ================= */
function safeLS(key: string): string {
  try {
    if (typeof localStorage === "undefined") return "";
    return localStorage.getItem(key) || "";
  } catch {
    return "";
  }
}
function setLS(key: string, val: string) {
  try {
    if (typeof localStorage === "undefined") return;
    localStorage.setItem(key, val);
  } catch {}
}

function getUserId(): string {
  const direct =
    safeLS("userId") ||
    safeLS("uid") ||
    safeLS("uidUsuario") ||
    safeLS("usuarioId") ||
    "";
  if (direct) return direct;
  try {
    const raw = safeLS("user");
    if (raw) {
      const u = JSON.parse(raw);
      return u?._id || u?.id || u?.userId || "";
    }
  } catch {}
  const mockUid = "mock_user_id_123456";
  if (process.env.NODE_ENV !== "production") {
    console.warn("Usuário não logado. Usando ID mock:", mockUid);
  }
  return mockUid;
}

function buildHeaders(): Record<string, string> {
  const h: Record<string, string> = {
    "Content-Type": "application/json",
  };
  const token = safeLS("token") || safeLS("jwt") || safeLS("authToken");
  const uid = getUserId();
  if (token) h.Authorization = `Bearer ${token}`;
  if (uid && uid !== "mock_user_id_123456") h["x-user-id"] = uid;
  return h;
}

async function safeJson(res: Response) {
  if (!res.ok) return null;
  const ct = res.headers.get("content-type") || "";
  if (!ct.includes("application/json")) return null;
  try {
    return await res.json();
  } catch {
    return null;
  }
}

/* ================= Helpers numéricos ================= */
function toNumberSafe(v: unknown): number {
  if (v == null) return 0;
  if (typeof v === "number") return v;
  if (typeof v === "string")
    return Number(v.replace(/\./g, "").replace(",", "."));
  if (typeof v === "object" && v && "$numberDecimal" in (v as any)) {
    const val = (v as { $numberDecimal?: string }).$numberDecimal;
    return val ? Number(val) : 0;
  }
  return 0;
}

/* ================= Normalizadores ================= */
type ApiAccountLike = Partial<{
  _id: string;
  id: string;
  banco: string;
  instituicao: string;
  tipo: AccountType | string;
  saldo: number | string | { $numberDecimal?: string };
  status: "Ativa" | "Inativa" | string;
  cadastro: string;
  color: string;
}>;

function normalizeAccountFromApi(a: unknown): Account {
  const acc = (a ?? {}) as ApiAccountLike;
  return {
    id: String(acc._id ?? acc.id ?? ""),
    banco: acc.banco ?? "",
    instituicao: acc.instituicao ?? "",
    tipo:
      (acc.tipo === "Conta Corrente" ||
        acc.tipo === "Poupança" ||
        acc.tipo === "Carteira" ||
        acc.tipo === "Outros"
        ? (acc.tipo as AccountType)
        : "Conta Corrente") || "Conta Corrente",
    saldo: toNumberSafe(acc.saldo),
    status:
      (acc.status === "Ativa" || acc.status === "Inativa"
        ? (acc.status as "Ativa" | "Inativa")
        : "Ativa") ?? "Ativa",
    cadastro: acc.cadastro ?? "",
    color: acc.color ?? INK,
  };
}

type ApiTxLike = Partial<{
  _id: string;
  id: string;
  tipo: TransactionType | string;
  titulo: string;
  valor: number | string;
  data: string | Date;
  categoria: string;
}>;

function normalizeTxFromApi(t: unknown): Transaction {
  const tx = (t ?? {}) as ApiTxLike;
  const isDespesa = tx.tipo === "DESPESA";
  const isReceita = tx.tipo === "RECEITA";
  return {
    id: String(tx._id ?? tx.id ?? cid("tx")),
    tipo: isDespesa ? "DESPESA" : isReceita ? "RECEITA" : "DESPESA",
    titulo: tx.titulo ?? "",
    valor: toNumberSafe(tx.valor),
    data: tx.data ? new Date(tx.data as string) : new Date(),
    categoria: tx.categoria ?? "",
  };
}

function normalizeCategoryFromApi(c: unknown): Category {
  const cat = (c ?? {}) as ApiCategoryLike;
  const id = cat._id ?? cat.id ?? "";
  const nome = cat.nomeCategoria ?? cat.nome ?? cat.name ?? "";
  const tipo = cat.tipoCategoria ?? cat.tipo ?? undefined;
  return {
    id: String(id),
    nome: String(nome),
    tipo: tipo ? String(tipo) : undefined,
  };
}

/* ======= NOVOS TIPOS / NORMALIZADORES PARA RECEITA / DESPESA ======= */
type ApiReceitaLike = Partial<{
  _id: string;
  _idUsuario: string;
  _idContaBancaria: string;
  _idCategoria: string;
  valorReceita: number | string | { $numberDecimal?: string };
  dataReceita: string;
  createdAt: string;
  updatedAt: string;
}>;

type ApiDespesaLike = Partial<{
  _id: string;
  _idUsuario: string;
  _idContaBancaria: string;
  _idCategoria: string;
  valorDespesa: number | string | { $numberDecimal?: string };
  dataDespesa: string;
  createdAt: string;
  updatedAt: string;
}>;

function normalizeReceitaToTx(r: unknown): Transaction {
  const rec = (r ?? {}) as ApiReceitaLike;
  const valor = toNumberSafe(rec.valorReceita);
  const rawDate = rec.dataReceita || rec.createdAt || rec.updatedAt;
  const data = rawDate ? new Date(rawDate) : new Date();
  return {
    id: String(rec._id ?? cid("tx")),
    tipo: "RECEITA",
    titulo: "Receita",
    valor,
    data,
    categoria: rec._idCategoria ? String(rec._idCategoria) : undefined,
  };
}

function normalizeDespesaToTx(d: unknown): Transaction {
  const desp = (d ?? {}) as ApiDespesaLike;
  const valor = toNumberSafe(desp.valorDespesa);
  const rawDate = desp.dataDespesa || desp.createdAt || desp.updatedAt;
  const data = rawDate ? new Date(rawDate) : new Date();
  return {
    id: String(desp._id ?? cid("tx")),
    tipo: "DESPESA",
    titulo: "Despesa",
    valor,
    data,
    categoria: desp._idCategoria ? String(desp._idCategoria) : undefined,
  };
}

// ================= NORMALIZADOR DE INVESTIMENTO =================
function normalizeInvestimentoFromApi(i: unknown): Investimento {
  const inv = (i ?? {}) as any;
  return {
    id: String(inv._id ?? inv.id ?? cid("inv")),
    objetivo: String(inv._nomeObjetivo ?? inv.objetivo ?? "Sem Objetivo"),
    tipo: (inv._tipoInvestimento ?? inv.tipo ?? "OUTROS") as InvestimentoType,
    valor: toNumberSafe(inv._valor ?? inv.valor),
    rendimento: toNumberSafe(inv._rendimento ?? inv.rendimento),
    vencimento: inv._dataVencimento ? new Date(inv._dataVencimento) : new Date(),
    dataAplicacao: inv.dataInicio ? new Date(inv.dataInicio) : new Date(),
    status: (inv._status === "Inativo" ? "Inativo" : "Ativo") as "Ativo" | "Inativo",
  };
}

/* ================= MOCK DATA (fallback local) ================= */
const ACCS: Account[] = [
  {
    id: "acc_bancoA",
    banco: "Banco A",
    instituicao: "Inter",
    tipo: "Conta Corrente",
    saldo: 1000,
    status: "Ativa",
    cadastro: "10/10/2025",
    color: INK,
  },
  {
    id: "acc_bancoB",
    banco: "Banco B",
    instituicao: "Nubank",
    tipo: "Poupança",
    saldo: 800.5,
    status: "Ativa",
    cadastro: "05/10/2025",
    color: RED,
  },
  {
    id: "acc_bancoC",
    banco: "Banco C",
    instituicao: "Itaú",
    tipo: "Carteira",
    saldo: 95.75,
    status: "Inativa",
    cadastro: "02/10/2025",
    color: GREEN,
  },
];

const findAcc = (id?: string | null) => ACCS.find((a) => a.id === id) ?? ACCS[0];

/* ================= SVG helper ================= */
const Svg = ({
  children,
  size = 16,
  stroke = "#fff",
  strokeWidth = 1.8,
  fill = "none",
  className = "",
}: {
  children: React.ReactNode;
  size?: number;
  stroke?: string;
  strokeWidth?: number;
  fill?: string;
  className?: string;
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill={fill}
    stroke={stroke}
    strokeWidth={strokeWidth}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
  >
    {children}
  </svg>
);

/* ================= Ícones reutilizáveis ================= */
const IconSquarePlus = ({ color }: { color: string }) => (
  <Svg size={20} stroke={color} strokeWidth={1.8}>
    <rect x="4" y="4" width="16" height="16" rx="2" />
    <path d="M12 8v8M8 12h8" />
  </Svg>
);
const IconSquareArrows = ({ color }: { color: string }) => (
  <Svg size={20} stroke={color} strokeWidth={1.8}>
    <rect x="4" y="4" width="16" height="16" rx="2" />
    <path d="M9 10l-2 2 2 2" />
    <path d="M15 14l2-2-2-2" />
    <path d="M7 12h10" />
  </Svg>
);
const IconSquareChart = ({ color }: { color: string }) => (
  <Svg size={20} stroke={color} strokeWidth={1.8}>
    <rect x="4" y="4" width="16" height="16" rx="2" />
    <path d="M8 16h8" />
    <path d="M10 14v-2" />
    <path d="M12 14v-4" />
    <path d="M14 14v-6" />
  </Svg>
);
const IconGlobeWhite = () => (
  <Svg>
    <circle cx="12" cy="12" r="8" />
    <path d="M4 12h16" />
    <path d="M12 4c2.5 3 2.5 13 0 16" />
    <path d="M12 4c-2.5 3-2.5 13 0 16" />
  </Svg>
);
const IconPhoneWhite = () => (
  <Svg>
    <rect x="8" y="5" width="8" height="14" rx="2" />
    <line x1="11" y1="7.5" x2="13" y2="7.5" />
    <line x1="10" y1="17" x2="14" y2="17" />
  </Svg>
);
const IconMoneyWhite = () => (
  <Svg>
    <path d="M8 9.5a4 4 0 1 1 8 0v5a4 4 0 1 1-8 0v-5z" />
    <path d="M12 8v8m-2-2h4" />
  </Svg>
);
const IconArrowDown = ({ color = RED }: { color?: string }) => (
  <Svg stroke={color} fill="none" strokeWidth={2}>
    <path d="M12 5v10" />
    <path d="M8.5 11.5L12 15l3.5-3.5" />
  </Svg>
);
const IconArrowUp = ({ color = GREEN }: { color?: string }) => (
  <Svg stroke={color} fill="none" strokeWidth={2}>
    <path d="M12 19V9" />
    <path d="M8.5 12.5L12 9l3.5 3.5" />
  </Svg>
);
const IconEditSquare = ({ color }: { color: string }) => (
  <Svg size={20} stroke={color} strokeWidth={1.8}>
    <rect x="4" y="4" width="16" height="16" rx="2" />
    <path d="M14.5 8.5l1 1-5 5-1.5.5.5-1.5 5-5z" />
  </Svg>
);
const IconChevronDown = ({ stroke = "#0C1A2A" }: { stroke?: string }) => (
  <Svg size={16} stroke={stroke} strokeWidth={1.8}>
    <path d="M8 10l4 4 4-4" />
  </Svg>
);

/* ================= Ícones dos cards info da conta ================= */
const InfoBox = ({ children }: { children: React.ReactNode }) => (
  <span className="inline-grid h-5 w-5 place-items-center rounded-[4px] border border-slate-300 bg-white">
    {children}
  </span>
);
const IcoBank = () => (
  <Svg size={14} stroke="#2b3645" strokeWidth={1.6}>
    <path d="M5 10h14M7 10v6m4-6v6m4-6v6M5 8l7-4 7 4" />
  </Svg>
);
const IcoStatus = () => (
  <Svg size={14} stroke="#2b3645" strokeWidth={1.6}>
    <circle cx="12" cy="12" r="6" />
    <path d="M9.5 12l2 2 3-3" />
  </Svg>
);
const IcoType = () => (
  <Svg size={14} stroke="#2b3645" strokeWidth={1.6}>
    <circle cx="9" cy="9" r="1.7" />
    <circle cx="15" cy="12" r="1.7" />
    <circle cx="9" cy="15" r="1.7" />
  </Svg>
);
const IcoCalendar = () => (
  <Svg size={14} stroke="#2b3645" strokeWidth={1.6}>
    <rect x="6" y="7" width="12" height="10" rx="2" />
    <path d="M7 10h10" />
    <path d="M9 5v4M15 5v4" />
  </Svg>
);

/* ================= Bolinha colorida da transação ================= */
function RoundBadge({
  color,
  children,
}: {
  color: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className="inline-grid h-8 w-8 place-items-center rounded-full"
      style={{
        backgroundColor: color,
      }}
    >
      <span className="text-white">{children}</span>
    </span>
  );
}

/* ================= Categorias (API) ================= */
async function fetchCategoriesFromApi(): Promise<Category[]> {
  const headers = buildHeaders();
  const urls = [`${API_BASE}/api/categorias`, `${API_BASE}/categorias`];
  for (const url of urls) {
    try {
      const res = await fetch(url, {
        headers,
      });
      const data = await safeJson(res);
      if (!data) continue;
      const arr =
        (Array.isArray(data)
          ? data
          : data?.categorias || data?.items || data?.lista || data?.data) ?? [];
      if (Array.isArray(arr)) {
        return arr
          .map(normalizeCategoryFromApi)
          .filter((c) => (c.id || c.nome) && c.nome)
          .sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
      }
    } catch {}
  }
  return [];
}

/* ================= Investimentos (API) ================= */
async function fetchInvestmentsFromApi(
  userId: string,
  accountId: string
): Promise<Investimento[] | null> {
  const headers = buildHeaders();
  const urls = [
    `${API_BASE}/api/investimentos?userId=${userId}&accountId=${accountId}`,
    `${API_BASE}/investimentos/usuario/${userId}/conta/${accountId}`,
    `${API_BASE}/api/investimentos?userId=${userId}`,
    `${API_BASE}/investimentos/usuario/${userId}`,
  ];

  let allInvestments: Investimento[] = [];

  for (const url of urls) {
    try {
      const res = await fetch(url, { headers });
      const data = await safeJson(res);
      const arr = Array.isArray(data)
        ? data
        : data?.investimentos || data?.items || data?.lista || data?.data || [];

      if (Array.isArray(arr) && arr.length > 0) {
        allInvestments = arr
          .map(normalizeInvestimentoFromApi)
          .filter(
            (inv) =>
              !inv.id.startsWith("inv_") || url.includes(`conta/${accountId}`)
          )
          .sort((a, b) => b.dataAplicacao.getTime() - a.dataAplicacao.getTime());

        if (url.includes(accountId) && allInvestments.length > 0) {
          console.log(
            `Investimentos carregados na rota específica para conta ${accountId}.`
          );
          return allInvestments;
        }

        if (allInvestments.length > 0) {
          continue;
        }
      }
      if (res.ok && !url.includes(`usuario/${userId}`)) return [];
    } catch (e) {
      console.error(`Falha ao buscar investimentos na rota: ${url}`, e);
    }
  }

  return allInvestments.length > 0 ? allInvestments : null;
}

/* ===== NOVO: BUSCA RECEITAS + DESPESAS DIRETO DA API ===== */
async function fetchTransactionsFromApi(
  userId: string,
  accountId: string
): Promise<Transaction[]> {
  const headers = buildHeaders();
  const uidEnc = encodeURIComponent(userId);
  const accEnc = encodeURIComponent(accountId);

  const urlsReceitas = [
    `${API_BASE}/api/receitas?userId=${uidEnc}&accountId=${accEnc}`,
    `${API_BASE}/receitas/usuario/${uidEnc}/conta/${accEnc}`,
    `${API_BASE}/api/receitas?userId=${uidEnc}`,
    `${API_BASE}/receitas/usuario/${uidEnc}`,
    `${API_BASE}/api/receitas`,
  ];

  const urlsDespesas = [
    `${API_BASE}/api/despesas?userId=${uidEnc}&accountId=${accEnc}`,
    `${API_BASE}/despesas/usuario/${uidEnc}/conta/${accEnc}`,
    `${API_BASE}/api/despesas?userId=${uidEnc}`,
    `${API_BASE}/despesas/usuario/${uidEnc}`,
    `${API_BASE}/api/despesas`,
  ];

  const tx: Transaction[] = [];

  const loadTipo = async (
    urls: string[],
    kind: "RECEITA" | "DESPESA"
  ): Promise<void> => {
    for (const url of urls) {
      try {
        const res = await fetch(url, { headers });
        const data = await safeJson(res);
        const arr =
          (Array.isArray(data)
            ? data
            : data?.items ||
              data?.lista ||
              data?.data ||
              data?.receitas ||
              data?.despesas) ?? [];

        if (!Array.isArray(arr) || arr.length === 0) {
          if (res.ok && !url.includes("usuario/")) return;
          continue;
        }

        const mapped = arr
          .filter((raw: any) => {
            const conta = String(raw._idContaBancaria ?? "");
            const user = String(raw._idUsuario ?? "");
            const okConta = !conta || conta === accountId;
            const okUser = !user || user === userId;
            return okConta && okUser;
          })
          .map((raw: any) =>
            kind === "RECEITA"
              ? normalizeReceitaToTx(raw)
              : normalizeDespesaToTx(raw)
          );

        tx.push(...mapped);
        return;
      } catch (e) {
        console.warn("Falha ao buscar", kind, "na rota", url, e);
      }
    }
  };

  await loadTipo(urlsReceitas, "RECEITA");
  await loadTipo(urlsDespesas, "DESPESA");

  if (tx.length === 0) return [];
  return tx.sort((a, b) => b.data.getTime() - a.data.getTime());
}

/* ================= DELETE INVESTIMENTO NO SERVIDOR ================= */
async function deleteInvestmentOnServer(
  invest: Investimento,
  accountId: string
): Promise<boolean> {
  const investId = invest.id;
  const userId = getUserId();

  if (!investId || investId.startsWith("inv_")) {
    console.warn(
      `Tentativa de deletar mock ID ${investId} no servidor ignorada.`
    );
    return true;
  }

  const headers = buildHeaders();

  const encodedId = encodeURIComponent(investId);
  const encodedUser = encodeURIComponent(userId);
  const encodedConta = encodeURIComponent(accountId);

  const urls = [
    `${API_BASE}/api/investimentos/${encodedId}`,
    `${API_BASE}/investimentos/${encodedId}`,
    `${API_BASE}/api/investimentos/${encodedId}?userId=${encodedUser}&accountId=${encodedConta}`,
    `${API_BASE}/api/investimentos/usuario/${encodedUser}/conta/${encodedConta}/${encodedId}`,
    `${API_BASE}/investimentos/usuario/${encodedUser}/conta/${encodedConta}/${encodedId}`,
  ];

  for (const url of urls) {
    try {
      const r = await fetch(url, {
        method: "DELETE",
        headers,
      });

      console.log(
        `Tentativa de DELETE em ${url}. Status de resposta: ${r.status}`
      );

      if (r.ok || r.status === 204) {
        console.log(
          `Investimento ${investId} deletado com sucesso na rota: ${url} (Status: ${r.status})`
        );
        return true;
      }

      if (r.status === 404) {
        const text = await r.text();
        console.warn(`Rota não encontrada em ${url}. Resposta: ${text}`);
        continue;
      }

      const errorText = await r.text();
      console.error(
        `Falha na exclusão da API: Status ${r.status}. Resposta: ${errorText}`
      );
    } catch (e) {
      console.error(
        `Falha de rede/comunicação ao deletar investimento na rota: ${url}`,
        e
      );
    }
  }

  console.error(`Falha ao deletar investimento ${investId} em todas as rotas.`);
  alert(
    "Atenção: Falha ao deletar o investimento no servidor. A lista será restaurada."
  );
  return false;
}

/* ================= POST / PATCH helpers = ================= */
async function postFirstOk(urls: string[], body: any) {
  const headers = buildHeaders();
  for (const url of urls) {
    try {
      const r = await fetch(url, {
        method: "POST",
        headers,
        body: JSON.stringify(body),
      });
      if (r.ok) {
        const data = await safeJson(r);
        return data ?? {};
      }
    } catch {}
  }
  throw new Error("Falha ao salvar no servidor (todas as rotas).");
}

function extractSaldoFromResponse(resp: any): number | null {
  const paths = [
    resp?.contaAfter?.saldo?.$numberDecimal,
    resp?.contaAfter?.saldo,
    resp?.conta?.saldo?.$numberDecimal,
    resp?.conta?.saldo,
    resp?.saldo,
    resp?.novoSaldo,
    resp?.saldoAtual,
  ];
  for (const v of paths) {
    if (v === undefined || v === null) continue;
    const n = toNumberSafe(v);
    if (!Number.isNaN(n)) return n;
  }
  return null;
}
function extractCreatedId(resp: any): string | null {
  const candidates = [
    resp?._id,
    resp?.id,
    resp?.data?._id,
    resp?.data?.id,
    resp?.receita?._id,
    resp?.despesa?._id,
    resp?.investimento?._id,
    Array.isArray(resp?.items) ? resp.items[0]?._id : null,
  ];
  for (const c of candidates) if (c) return String(c);
  return null;
}

async function patchSaldoDelta(
  contaId: string,
  delta: number,
  newTotal?: number
): Promise<number | null> {
  const headers = buildHeaders();
  const body: any = {
    delta,
    operacao: delta >= 0 ? "somar" : "subtrair",
  };
  if (typeof newTotal === "number" && Number.isFinite(newTotal))
    body.saldo = Number(newTotal.toFixed(2));

  const urls = [
    `${API_BASE}/api/contas/saldo/${encodeURIComponent(contaId)}`,
    `${API_BASE}/contas/saldo/${encodeURIComponent(contaId)}`,
  ];

  for (const url of urls) {
    try {
      const r = await fetch(url, {
        method: "PATCH",
        headers,
        body: JSON.stringify(body),
      });
      if (r.ok) {
        const data = await safeJson(r);
        const s = extractSaldoFromResponse(data);
        if (s != null) return s;
      }
    } catch {}
  }
  return null;
}

/* ================= Cache (tx, saldo, investimentos) ================= */
const txCacheKey = (accId: string, userId: string) =>
  `tx_cache_${accId}_${userId || "anon"}`;
const saldoCacheKey = (accId: string, userId: string) =>
  `saldo_cache_${accId}_${userId || "anon"}`;
const investCacheKey = (accId: string, userId: string) =>
  `invest_cache_${accId}_${userId || "anon"}`;

function serializeTx(list: Transaction[]) {
  return JSON.stringify(
    list.map((t) => ({ ...t, data: t.data.toISOString() }))
  );
}
function deserializeTx(raw: string): Transaction[] {
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((t) => ({
      id: String(t.id || cid("tx")),
      tipo: (t.tipo === "RECEITA" ? "RECEITA" : "DESPESA") as TransactionType,
      titulo: String(t.titulo || ""),
      valor: toNumberSafe(t.valor),
      data: new Date(t.data || new Date().toISOString()),
      categoria: t.categoria ? String(t.categoria) : undefined,
    }));
  } catch {
    return [];
  }
}
function uniqMergeTx(a: Transaction[], b: Transaction[]) {
  const m = new Map<string, Transaction>();
  const key = (t: Transaction) =>
    `${t.id}|${t.tipo}|${t.titulo}|${t.valor}|${t.data
      .toISOString()
      .slice(0, 10)}|${t.categoria ?? ""}`;
  [...a, ...b].forEach((t) => {
    m.set(key(t), t);
  });
  return [...m.values()].sort((x, y) => y.data.getTime() - x.data.getTime());
}

// SERIALIZAÇÃO DE INVESTIMENTOS
function serializeInvest(list: Investimento[]) {
  return JSON.stringify(
    list.map((i) => ({
      ...i,
      vencimento: i.vencimento.toISOString(),
      dataAplicacao: i.dataAplicacao.toISOString(),
    }))
  );
}

function deserializeInvest(raw: string): Investimento[] {
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((i) => ({
      id: String(i.id || cid("inv")),
      objetivo: String(i.objetivo || "Sem Objetivo"),
      tipo: (i.tipo || "OUTROS") as InvestimentoType,
      valor: toNumberSafe(i.valor),
      rendimento: toNumberSafe(i.rendimento),
      vencimento: new Date(i.vencimento || new Date().toISOString()),
      dataAplicacao: new Date(i.dataAplicacao || new Date().toISOString()),
      status: (i.status === "Inativo" ? "Inativo" : "Ativo") as
        | "Ativo"
        | "Inativo",
    }));
  } catch {
    return [];
  }
}

/* ================= Modais (Edit/Delete/Add...) ================= */
function EditModal({
  tx,
  account,
  onCancel,
  onSave,
  categories,
}: {
  tx: Transaction;
  account: Account;
  onCancel: () => void;
  onSave: (updated: Transaction) => void;
  categories: Category[];
}) {
  const isDespesa = tx.tipo === "DESPESA";
  const mainColor = isDespesa ? RED : GREEN;
  const tituloHeader = isDespesa ? "Editar Despesa" : "Editar Receita";
  const contaBancaria = account.banco;

  const [valor, setValor] = React.useState(
    tx.valor.toString().replace(".", ",")
  );
  const [categoria, setCategoria] = React.useState(
    tx.categoria ?? "Vale Alimentação"
  );
  const [catOpen, setCatOpen] = React.useState(false);

  const salvar = () => {
    const normalizado = toNumberSafe(valor);
    const updated: Transaction = {
      ...tx,
      valor: isNaN(normalizado) ? tx.valor : normalizado,
      categoria,
    };
    onSave(updated);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4">
      <div className="w-full max-w-[360px] rounded-xl border border-slate-200 bg-white p-4 shadow-xl">
        <div className="mb-4 flex items-start gap-2">
          <div
            className="grid h-6 w-6 place-items-center rounded-[4px] border"
            style={{
              borderColor: mainColor,
              color: mainColor,
            }}
          >
            <IconEditSquare color={mainColor} />
          </div>
          <div
            className="text-base font-semibold leading-tight"
            style={{
              color: mainColor,
            }}
          >
            {tituloHeader}
          </div>
        </div>

        <div className="space-y-4 text-[14px] text-[#0C1A2A]">
          <div className="grid gap-1">
            <label className="text-[13px] text-[#0C1A2A] font-medium">
              Conta Bancária:
            </label>
            <button
              className="flex h-10 w-full items-center justify-between rounded-md border border-slate-300 bg-white px-3 text-left text-[14px] text-slate-500"
              onClick={() => alert("trocar conta (placeholder)")}
              title="Alterar Conta Bancária"
            >
              <span className="truncate">{contaBancaria}</span>
              <IconChevronDown stroke="#0C1A2A" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-1">
              <label
                className="text-[13px] font-medium text-[#0C1A2A]"
                htmlFor="valor-edit"
              >
                Valor:
              </label>
              <input
                id="valor-edit"
                className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-[14px] text-[#0C1A2A] outline-none placeholder:text-slate-400"
                value={valor}
                onChange={(e) => setValor(e.target.value)}
                placeholder="0,00"
                title="Valor da transação"
              />
            </div>

            <div className="grid gap-1">
              <label
                className="text-[13px] font-medium text-[#0C1A2A]"
                htmlFor="categoria-edit"
              >
                Categoria:
              </label>
              <div className="relative">
                <button
                  id="categoria-edit"
                  className="flex h-10 w-full items-center justify-between rounded-md border border-slate-300 bg-white px-3 text-left text-[14px] text-slate-500"
                  onClick={() => {
                    if (categories.length === 0) {
                      const nova = prompt("Nova categoria:", categoria);
                      if (nova) setCategoria(nova);
                      return;
                    }
                    setCatOpen((v) => !v);
                  }}
                  title="Selecionar categoria"
                >
                  <span className="truncate">{categoria}</span>
                  <IconChevronDown stroke="#0C1A2A" />
                </button>

                {catOpen && categories.length > 0 ? (
                  <div
                    className="absolute left-0 right-0 z-10 mt-1 max-h-48 overflow-auto rounded-md border border-slate-300 bg-white shadow-md"
                    onMouseLeave={() => setCatOpen(false)}
                  >
                    {categories.map((c) => (
                      <button
                        key={c.id || c.nome}
                        className="flex w-full items-center justify-between px-3 py-2 text-left text-[14px] hover:bg-slate-50"
                        onClick={() => {
                          setCategoria(c.nome);
                          setCatOpen(false);
                        }}
                        title={c.tipo ? `Tipo: ${c.tipo}` : c.nome}
                      >
                        <span className="truncate">{c.nome}</span>
                        {c.tipo ? (
                          <span className="ml-2 text-xs text-slate-500">
                            {c.tipo}
                          </span>
                        ) : null}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            className="h-10 rounded-md border border-slate-300 bg-white text-[15px] font-medium text-[#0C1A2A] hover:bg-slate-50"
            onClick={onCancel}
          >
            Cancelar
          </button>
          <button
            className="h-10 rounded-md border text-[15px] font-medium text-white hover:brightness-110"
            style={{
              backgroundColor: mainColor,
              borderColor: mainColor,
            }}
            onClick={salvar}
          >
            Editar
          </button>
        </div>
      </div>
    </div>
  );
}

function DeleteModal({
  account,
  tx,
  onCancel,
  onConfirm,
}: {
  account: Account;
  tx: Transaction;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const textoTipo = tx.tipo === "DESPESA" ? "a despesa" : "a receita";
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4">
      <div className="w-full max-w-[360px] rounded-xl border border-slate-200 bg-white p-4 shadow-xl">
        <div className="mb-4 flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-full bg-[#0C1A2A]" />
            <div className="text-base font-semibold leading-tight text-[#0C1A2A]">
              {account.banco}
            </div>
          </div>
          <div className="grid h-9 w-9 place-items-center rounded-lg border border-slate-300 bg-white text-[#0C1A2A]">
            <Trash2 size={18} strokeWidth={2} />
          </div>
        </div>

        <p className="mb-4 text-[15px] leading-snug text-[#0C1A2A]">
          Tem certeza que deseja deletar {textoTipo}?
        </p>

        <div className="grid grid-cols-2 gap-3">
          <button
            className="h-10 rounded-md border border-slate-300 bg-white text-[15px] font-medium text-[#0C1A2A] hover:bg-slate-50"
            onClick={onCancel}
          >
            Cancelar
          </button>
          <button
            className="h-10 rounded-md border border-[#C62828] bg-[#C62828] text-[15px] font-medium text-white hover:brightness-110"
            onClick={onConfirm}
          >
            Deletar
          </button>
        </div>
      </div>
    </div>
  );
}

/* =================================================================
   Modais de Investimento
   ================================================================= */

function EditInvestModal({
  invest,
  onCancel,
  onSave,
}: {
  invest: Investimento;
  onCancel: () => void;
  onSave: (updated: Investimento) => void;
}) {
  const mainColor = INK;
  const [objetivo, setObjetivo] = React.useState(invest.objetivo);
  const [valor, setValor] = React.useState(
    invest.valor.toString().replace(".", ",")
  );

  const salvar = () => {
    const normalizado = toNumberSafe(valor);
    const updated: Investimento = {
      ...invest,
      objetivo: objetivo,
      valor: isNaN(normalizado) ? invest.valor : normalizado,
    };
    onSave(updated);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4">
      <div className="w-full max-w-[360px] rounded-xl border border-slate-200 bg-white p-4 shadow-xl">
        <div className="mb-4 flex items-start gap-2">
          <div
            className="grid h-6 w-6 place-items-center rounded-[4px] border"
            style={{
              borderColor: mainColor,
              color: mainColor,
            }}
          >
            <IconEditSquare color={mainColor} />
          </div>
          <div
            className="text-base font-semibold leading-tight"
            style={{
              color: mainColor,
            }}
          >
            Editar Investimento
          </div>
        </div>

        <div className="space-y-4 text-[14px] text-[#0C1A2A]">
          <div className="grid gap-1">
            <label className="text-[13px] text-[#0C1A2A] font-medium">
              Tipo:
            </label>
            <p className="font-medium text-[15px] text-[#0C1A2A]">
              {invest.tipo}
            </p>
          </div>
          <div className="grid gap-1">
            <label
              className="text-[13px] font-medium text-[#0C1A2A]"
              htmlFor="objetivo-edit-invest"
            >
              Objetivo:
            </label>
            <input
              id="objetivo-edit-invest"
              className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-[14px] text-[#0C1A2A] outline-none placeholder:text-slate-400"
              value={objetivo}
              onChange={(e) => setObjetivo(e.target.value)}
              placeholder="Nome do Objetivo"
              title="Objetivo do Investimento"
            />
          </div>
          <div className="grid gap-1">
            <label
              className="text-[13px] font-medium text-[#0C1A2A]"
              htmlFor="valor-edit-invest"
            >
              Valor Aplicado:
            </label>
            <input
              id="valor-edit-invest"
              className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-[14px] text-[#0C1A2A] outline-none placeholder:text-slate-400"
              value={valor}
              onChange={(e) => setValor(e.target.value)}
              placeholder="0,00"
              title="Valor do Investimento"
            />
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            className="h-10 rounded-md border border-slate-300 bg-white text-[15px] font-medium text-[#0C1A2A] hover:bg-slate-50"
            onClick={onCancel}
          >
            Cancelar
          </button>
          <button
            className="h-10 rounded-md border text-[15px] font-medium text-white hover:brightness-110"
            style={{
              backgroundColor: mainColor,
              borderColor: mainColor,
            }}
            onClick={salvar}
          >
            Salvar
          </button>
        </div>
      </div>
    </div>
  );
}

function DeleteInvestModal({
  invest,
  onCancel,
  onConfirm,
}: {
  invest: Investimento;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4">
      <div className="w-full max-w-[360px] rounded-xl border border-slate-200 bg-white p-4 shadow-xl">
        <div className="mb-4 flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-full bg-[#0C1A2A]" />
            <div className="text-base font-semibold leading-tight text-[#0C1A2A]">
              Excluir Investimento
            </div>
          </div>
          <div className="grid h-9 w-9 place-items-center rounded-lg border border-slate-300 bg-white text-[#0C1A2A]">
            <Trash2 size={18} strokeWidth={2} />
          </div>
        </div>

        <p className="mb-4 text-[15px] leading-snug text-[#0C1A2A]">
          Tem certeza que deseja deletar o investimento{" "}
          <strong>{invest.objetivo}</strong>?
        </p>

        <div className="grid grid-cols-2 gap-3">
          <button
            className="h-10 rounded-md border border-slate-300 bg-white text-[15px] font-medium text-[#0C1A2A] hover:bg-slate-50"
            onClick={onCancel}
          >
            Cancelar
          </button>
          <button
            className="h-10 rounded-md border border-[#C62828] bg-[#C62828] text-[15px] font-medium text-white hover:brightness-110"
            onClick={onConfirm}
          >
            Deletar
          </button>
        </div>
      </div>
    </div>
  );
}

/* =================================================================
   Add Menu
   ================================================================= */

function AddMenuModal({
  onSelect,
  onClose,
}: {
  onSelect: (type: AddActionType) => void;
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[300px] rounded-xl border border-slate-200 bg-white p-2 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          className="flex w-full items-center gap-2 rounded-md px-3 py-3 text-left hover:bg-slate-50"
          onClick={() => onSelect("RECEITA")}
          title="Adicionar Receita"
        >
          <div
            className="grid h-6 w-6 place-items-center rounded-[4px] border"
            style={{
              borderColor: GREEN,
              color: GREEN,
            }}
          >
            <IconSquarePlus color={GREEN} />
          </div>
          <span
            className="text-[14px] font-medium"
            style={{
              color: GREEN,
            }}
          >
            Adicionar Receita
          </span>
        </button>

        <button
          className="flex w-full items-center gap-2 rounded-md px-3 py-3 text-left hover:bg-slate-50"
          onClick={() => onSelect("DESPESA")}
          title="Adicionar Despesa"
        >
          <div
            className="grid h-6 w-6 place-items-center rounded-[4px] border"
            style={{
              borderColor: RED,
              color: RED,
            }}
          >
            <IconSquarePlus color={RED} />
          </div>
          <span
            className="text-[14px] font-medium"
            style={{
              color: RED,
            }}
          >
            Adicionar Despesa
          </span>
        </button>

        <button
          className="flex w-full items-center gap-2 rounded-md px-3 py-3 text-left hover:bg-slate-50"
          onClick={() => onSelect("TRANSFERENCIA")}
          title="Adicionar Transferência"
        >
          <div
            className="grid h-6 w-6 place-items-center rounded-[4px] border"
            style={{
              borderColor: INK,
              color: INK,
            }}
          >
            <IconSquareArrows color={INK} />
          </div>
          <span
            className="text-[14px] font-medium"
            style={{
              color: INK,
            }}
          >
            Adicionar Transferência
          </span>
        </button>

        <button
          className="flex w-full items-center gap-2 rounded-md px-3 py-3 text-left hover:bg-slate-50"
          onClick={() => onSelect("INVESTIMENTO")}
          title="Adicionar Investimento"
        >
          <div
            className="grid h-6 w-6 place-items-center rounded-[4px] border"
            style={{
              borderColor: INK,
              color: INK,
            }}
          >
            <IconSquareChart color={INK} />
          </div>
          <span
            className="text-[14px] font-medium"
            style={{
              color: INK,
            }}
          >
            Adicionar Investimento
          </span>
        </button>
      </div>
    </div>
  );
}

/* ================= Add Receita / Despesa ================= */
function AddIncomeExpenseModal({
  kind,
  account,
  onCancel,
  onAdd,
  categories,
}: {
  kind: "RECEITA" | "DESPESA";
  account: Account;
  onCancel: () => void;
  onAdd: (tx: Transaction) => void;
  categories: Category[];
}) {
  const isDespesa = kind === "DESPESA";
  const mainColor = isDespesa ? RED : GREEN;
  const tituloHeader = isDespesa ? "Adicionar Despesa" : "Adicionar Receita";

  const [valor, setValor] = React.useState("");
  const [categoria, setCategoria] = React.useState("Vale Alimentação");
  const [catOpen, setCatOpen] = React.useState(false);

  const contaBancaria = account.banco;

  const handleAdd = () => {
    const normalizado = toNumberSafe(valor);
    const novoTx: Transaction = {
      id: cid("tx"),
      tipo: kind,
      titulo: categoria || (isDespesa ? "Despesa" : "Receita"),
      valor: isNaN(normalizado) ? 0 : normalizado,
      data: new Date(),
      categoria,
    };
    onAdd(novoTx);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4">
      <div className="w-full max-w-[360px] rounded-xl border border-slate-300 bg-white p-4 shadow-xl">
        <div className="mb-4 flex items-start gap-2">
          <div
            className="grid h-6 w-6 place-items-center rounded-[4px] border"
            style={{
              borderColor: mainColor,
              color: mainColor,
            }}
          >
            <IconSquarePlus color={mainColor} />
          </div>
          <div
            className="text-base font-semibold leading-tight"
            style={{
              color: mainColor,
            }}
          >
            {tituloHeader}
          </div>
        </div>

        <div className="space-y-4 text-[14px] text-[#0C1A2A]">
          <div className="grid gap-1">
            <label className="text-[13px] text-[#0C1A2A] font-medium">
              Conta Bancária:
            </label>
            <button
              className="flex h-10 w-full items-center justify-between rounded-md border border-slate-300 bg-white px-3 text-left text-[14px] text-slate-500"
              onClick={() => alert("trocar conta (placeholder)")}
              title="Alterar Conta Bancária"
            >
              <span className="truncate">{contaBancaria}</span>
              <IconChevronDown stroke="#0C1A2A" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-1">
              <label
                className="text-[13px] font-medium text-[#0C1A2A]"
                htmlFor="valor-add"
              >
                Valor:
              </label>
              <input
                id="valor-add"
                className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-[14px] text-[#0C1A2A] outline-none placeholder:text-slate-400"
                value={valor}
                onChange={(e) => setValor(e.target.value)}
                placeholder="0,00"
                title="Valor da transação"
              />
            </div>

            <div className="grid gap-1">
              <label
                className="text-[13px] font-medium text-[#0C1A2A]"
                htmlFor="categoria-add"
              >
                Categoria:
              </label>
              <div className="relative">
                <button
                  id="categoria-add"
                  className="flex h-10 w-full items-center justify-between rounded-md border border-slate-300 bg-white px-3 text-left text-[14px] text-slate-500"
                  onClick={() => {
                    if (categories.length === 0) {
                      const nova = prompt("Nova categoria:", categoria);
                      if (nova) setCategoria(nova);
                      return;
                    }
                    setCatOpen((v) => !v);
                  }}
                  title="Selecionar categoria"
                >
                  <span className="truncate">{categoria}</span>
                  <IconChevronDown stroke="#0C1A2A" />
                </button>

                {catOpen && categories.length > 0 ? (
                  <div
                    className="absolute left-0 right-0 z-10 mt-1 max-h-48 overflow-auto rounded-md border border-slate-300 bg-white shadow-md"
                    onMouseLeave={() => setCatOpen(false)}
                  >
                    {categories.map((c) => (
                      <button
                        key={c.id || c.nome}
                        className="flex w-full items-center justify-between px-3 py-2 text-left text-[14px] hover:bg-slate-50"
                        onClick={() => {
                          setCategoria(c.nome);
                          setCatOpen(false);
                        }}
                        title={c.tipo ? `Tipo: ${c.tipo}` : c.nome}
                      >
                        <span className="truncate">{c.nome}</span>
                        {c.tipo ? (
                          <span className="ml-2 text-xs text-slate-500">
                            {c.tipo}
                          </span>
                        ) : null}
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            className="h-10 rounded-md border bg-white text-[15px] font-medium hover:bg-slate-50"
            style={{
              borderColor: INK,
              color: INK,
            }}
            onClick={onCancel}
          >
            Cancelar
          </button>
          <button
            className="h-10 rounded-md border text-[15px] font-medium text-white hover:brightness-110"
            style={{
              backgroundColor: mainColor,
              borderColor: mainColor,
            }}
            onClick={handleAdd}
          >
            Adicionar
          </button>
        </div>
      </div>
    </div>
  );
}

/* ================= Transferência (placeholder) ================= */
function AddTransferModal({
  account,
  onCancel,
  onConfirm,
}: {
  account: Account;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const otherBanco = ACCS.find((a) => a.id !== account.id)?.banco ?? account.banco;
  const [origem, setOrigem] = React.useState(account.banco);
  const [destino, setDestino] = React.useState(otherBanco);
  const [valor, setValor] = React.useState("");

  const handleAdd = () => {
    console.log("Transferência:", {
      origem,
      destino,
      valor,
    });
    onConfirm();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4">
      <div className="w-full max-w-[360px] rounded-xl border border-slate-300 bg-white p-4 shadow-xl">
        <div className="mb-4 flex items-start gap-2">
          <div
            className="grid h-6 w-6 place-items-center rounded-[4px] border"
            style={{
              borderColor: INK,
              color: INK,
            }}
          >
            <IconSquareArrows color={INK} />
          </div>
          <div
            className="text-base font-semibold leading-tight"
            style={{
              color: INK,
            }}
          >
            Adicionar Transferência
          </div>
        </div>

        <div className="space-y-4 text-[14px] text-[#0C1A2A]">
          <div className="grid gap-1">
            <label className="text-[13px] font-medium text-[#0C1A2A]">
              Conta Bancária (Origem):
            </label>
            <button
              className="flex h-10 w-full items-center justify-between rounded-md border border-slate-300 bg-white px-3 text-left text-[14px] text-slate-500"
              onClick={() => alert("trocar conta (placeholder)")}
              title="Selecionar conta (origem)"
            >
              <span className="truncate">{origem}</span>
              <IconChevronDown stroke="#0C1A2A" />
            </button>
          </div>

          <div className="grid gap-1">
            <label className="text-[13px] font-medium text-[#0C1A2A]">
              Conta Bancária (Destino):
            </label>
            <button
              className="flex h-10 w-full items-center justify-between rounded-md border border-slate-300 bg-white px-3 text-left text-[14px] text-slate-500"
              onClick={() => {
                const nova = prompt("Destino:", destino);
                if (nova) setDestino(nova);
              }}
              title="Selecionar conta (destino)"
            >
              <span className="truncate">{destino}</span>
              <IconChevronDown stroke="#0C1A2A" />
            </button>
          </div>

          <div className="grid gap-1">
            <label
              className="text-[13px] font-medium text-[#0C1A2A]"
              htmlFor="valor-transfer"
            >
              Valor:
            </label>
            <input
              id="valor-transfer"
              className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-[14px] text-[#0C1A2A] outline-none placeholder:text-slate-400"
              value={valor}
              onChange={(e) => setValor(e.target.value)}
              placeholder="0,00"
              title="Valor da transferência"
            />
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            className="h-10 rounded-md border bg-white text-[15px] font-medium hover:bg-slate-50"
            style={{
              borderColor: INK,
              color: INK,
            }}
            onClick={onCancel}
          >
            Cancelar
          </button>
          <button
            className="h-10 rounded-md border text-[15px] font-medium text-white hover:brightness-110"
            style={{
              backgroundColor: INK,
              borderColor: INK,
            }}
            onClick={handleAdd}
          >
            Adicionar
          </button>
        </div>
      </div>
    </div>
  );
}

/* ================= Investimento - payload ================= */
type InvestimentoPayload = {
  _idUsuario: string;
  _idContaBancaria: string;
  _nomeObjetivo: string;
  _tipoInvestimento: string;
  _valor: number;
  _rendimento: number;
  _dataVencimento: string;
  _status: "Ativo" | "Inativo";
  _tipoOperacao: "Aplicacao" | "Resgate";
  dataInicio: string;
};

/* ================= Add Investimento ================= */
function AddInvestModal({
  account,
  onCancel,
  onConfirm,
  categories,
  onAddLocalInvest,
}: {
  account: Account;
  onCancel: () => void;
  onConfirm: (newInvest: Investimento) => void | Promise<void>;
  categories: Category[];
  onAddLocalInvest: (newInvest: Investimento) => void;
}) {
  const mainColor = INK;
  const uid = getUserId();

  const [contaBancaria] = React.useState(account.banco);
  const [objetivoInput, setObjetivoInput] =
    React.useState("Reserva de Emergência");
  const [vencimento, setVencimento] = React.useState("10/2028");
  const [tipo, setTipo] = React.useState<InvestimentoType>("LCA");
  const [valor, setValor] = React.useState("");
  const [rendimento, setRendimento] = React.useState("");
  const localId = React.useRef(cid("inv")).current;

  const tiposInvestimento: InvestimentoType[] = [
    "LCA",
    "CDB",
    "LCI",
    "TESOURO",
    "FUNDO",
    "OUTROS",
  ];

  const [tipoOpen, setTipoOpen] = React.useState(false);

  const handleAdd = async () => {
    const valorNormalizado = toNumberSafe(valor);
    const rendimentoNormalizado = toNumberSafe(rendimento);

    if (valorNormalizado <= 0) {
      alert("O valor do investimento deve ser maior que zero.");
      return;
    }

    if (!uid || uid === "mock_user_id_123456") {
      alert(
        "Erro: ID de usuário não encontrado. Não é possível salvar no servidor."
      );
      return;
    }

    let dataVencimentoIso = new Date().toISOString();
    let vencimentoDate = new Date();
    if (vencimento) {
      const [mesStr, anoStr] = vencimento.split("/");
      const mes = Number(mesStr);
      const ano = Number(anoStr.length === 2 ? `20${anoStr}` : anoStr);
      if (!isNaN(ano) && !isNaN(mes) && mes >= 1 && mes <= 12) {
        const ultimoDiaDoMes = new Date(ano, mes, 0).getDate();
        vencimentoDate = new Date(ano, mes - 1, ultimoDiaDoMes);
        dataVencimentoIso = vencimentoDate.toISOString();
      }
    }

    const novoInvestimentoLocal: Investimento = {
      id: localId,
      objetivo: objetivoInput,
      tipo: tipo,
      valor: valorNormalizado,
      rendimento: rendimentoNormalizado,
      vencimento: vencimentoDate,
      dataAplicacao: new Date(),
      status: "Ativo",
    };

    onAddLocalInvest(novoInvestimentoLocal);

    const payload: InvestimentoPayload = {
      _idUsuario: uid,
      _idContaBancaria: account.id,
      _nomeObjetivo: objetivoInput,
      _tipoInvestimento: tipo,
      _valor: valorNormalizado,
      _rendimento: rendimentoNormalizado,
      _dataVencimento: dataVencimentoIso,
      _status: "Ativo",
      _tipoOperacao: "Aplicacao",
      dataInicio: new Date().toISOString(),
    };

    console.log(
      "Tentando enviar payload de Investimento:",
      JSON.stringify(payload, null, 2)
    );

    try {
      const urls = [
        `${API_BASE}/api/investimento`,
        `${API_BASE}/api/investimentos`,
        `${API_BASE}/investimento`,
        `${API_BASE}/investimentos`,
      ];

      const resp = await postFirstOk(urls, payload);

      console.log("Resposta do Servidor (Investimento):", resp);

      const newId = extractCreatedId(resp);
      if (newId) {
        console.log("Investimento criado com ID:", newId);
        novoInvestimentoLocal.id = newId;
      }

      const saldoBack = extractSaldoFromResponse(resp);
      if (saldoBack == null) {
        const novoSaldo = Number(
          (account.saldo - valorNormalizado).toFixed(2)
        );
        await patchSaldoDelta(account.id, -valorNormalizado, novoSaldo);
      }

      await onConfirm(novoInvestimentoLocal);
    } catch (e: any) {
      console.error(
        "Falha ao salvar Investimento (Verifique o Servidor):",
        e?.message || e
      );
      alert(
        "Não foi possível salvar o investimento no servidor. (Verifique o console para detalhes)"
      );
      await onConfirm(novoInvestimentoLocal);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4">
      <div className="w-full max-w-[360px] rounded-xl border border-slate-300 bg-white p-4 shadow-xl">
        <div className="mb-4 flex items-start gap-2">
          <div
            className="grid h-6 w-6 place-items-center rounded-[4px] border"
            style={{
              borderColor: mainColor,
              color: mainColor,
            }}
          >
            <IconSquareChart color={mainColor} />
          </div>
          <div
            className="text-base font-semibold leading-tight"
            style={{
              color: mainColor,
            }}
          >
            Adicionar Investimento
          </div>
        </div>

        <div className="space-y-4 text-[14px] text-[#0C1A2A]">
          <div className="grid gap-1">
            <label className="text-[13px] text-[#0C1A2A] font-medium">
              Conta Bancária:
            </label>
            <button
              className="flex h-10 w-full items-center justify-between rounded-md border border-slate-300 bg-white px-3 text-left text-[14px] text-slate-500"
              onClick={() => alert("trocar conta (placeholder)")}
              title="Alterar Conta Bancária"
            >
              <span className="truncate">{contaBancaria}</span>
              <IconChevronDown stroke="#0C1A2A" />
            </button>
          </div>

          <div className="grid gap-1">
            <label
              className="text-[13px] font-medium text-[#0C1A2A]"
              htmlFor="objetivo-invest"
            >
              Objetivo:
            </label>
            <input
              id="objetivo-invest"
              className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-[14px] text-[#0C1A2A] outline-none placeholder:text-slate-400"
              value={objetivoInput}
              onChange={(e) => setObjetivoInput(e.target.value)}
              placeholder="Ex: Viagem, Carro Novo"
              title="Objetivo do investimento (texto livre)"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-1">
              <label
                className="text-[13px] font-medium text-[#0C1A2A]"
                htmlFor="vencimento-invest"
              >
                Vencimento:
              </label>
              <input
                id="vencimento-invest"
                className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-[14px] text-[#0C1A2A] outline-none placeholder:text-slate-400"
                value={vencimento}
                onChange={(e) => setVencimento(e.target.value)}
                placeholder="MM/AAAA"
                title="Vencimento do investimento (Mês/Ano)"
              />
            </div>

            <div className="grid gap-1">
              <label
                className="text-[13px] font-medium text-[#0C1A2A]"
                htmlFor="tipo-invest"
              >
                Tipo:
              </label>
              <div className="relative">
                <button
                  id="tipo-invest"
                  className="flex h-10 w-full items-center justify-between rounded-md border border-slate-300 bg-white px-3 text-left text-[14px] text-slate-500"
                  onClick={() => setTipoOpen((v) => !v)}
                  title="Selecionar Tipo de Investimento"
                >
                  <span className="truncate">{tipo}</span>
                  <IconChevronDown stroke="#0C1A2A" />
                </button>
                {tipoOpen && (
                  <div
                    className="absolute left-0 right-0 z-10 mt-1 max-h-48 overflow-auto rounded-md border border-slate-300 bg-white shadow-md"
                    onMouseLeave={() => setTipoOpen(false)}
                  >
                    {tiposInvestimento.map((t) => (
                      <button
                        key={t}
                        className="flex w-full items-center justify-between px-3 py-2 text-left text-[14px] hover:bg-slate-50"
                        onClick={() => {
                          setTipo(t);
                          setTipoOpen(false);
                        }}
                        title={t}
                      >
                        <span className="truncate">{t}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="grid gap-1">
              <label
                className="text-[13px] font-medium text-[#0C1A2A]"
                htmlFor="valor-invest"
              >
                Valor:
              </label>
              <input
                id="valor-invest"
                className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-[14px] text-[#0C1A2A] outline-none placeholder:text-slate-400"
                value={valor}
                onChange={(e) => setValor(e.target.value)}
                placeholder="0,00"
                title="Valor investido"
              />
            </div>

            <div className="grid gap-1">
              <label
                className="text-[13px] font-medium text-[#0C1A2A]"
                htmlFor="rendimento-invest"
              >
                Rendimento (% ao ano):
              </label>
              <input
                id="rendimento-invest"
                className="h-10 w-full rounded-md border border-slate-300 bg-white px-3 text-[14px] text-[#0C1A2A] outline-none placeholder:text-slate-400"
                value={rendimento}
                onChange={(e) => setRendimento(e.target.value)}
                placeholder="0,00"
                title="Rendimento anual (ex: 13.5)"
              />
            </div>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            className="h-10 rounded-md border border-slate-300 bg-white text-[15px] font-medium text-[#0C1A2A] hover:bg-slate-50"
            onClick={onCancel}
          >
            Cancelar
          </button>
          <button
            className="h-10 rounded-md border text-[15px] font-medium text-white hover:brightness-110"
            style={{
              backgroundColor: mainColor,
              borderColor: mainColor,
            }}
            onClick={handleAdd}
          >
            Adicionar
          </button>
        </div>
      </div>
    </div>
  );
}

/* ================= Lista de Investimentos ================= */
function InvestmentItem({
  inv,
  onEdit,
  onDelete,
}: {
  inv: Investimento;
  onEdit: (invest: Investimento) => void;
  onDelete: (invest: Investimento) => void;
}) {
  return (
    <div className="mb-2 flex items-center justify-between rounded-xl border border-slate-200 bg-white px-3 py-2.5 shadow-sm">
      <div className="flex min-w-0 flex-1 items-center gap-3">
        <RoundBadge color={INK}>
          <IconSquareChart color="#fff" />
        </RoundBadge>
        <div className="min-w-0">
          <div className="truncate text-[15px] font-medium text-[#0C1A2A]">
            {inv.objetivo} ({inv.tipo})
          </div>
          <div className="text-xs text-slate-500">
            Venc.: {dstr(inv.vencimento)} | Rend.:{" "}
            {inv.rendimento.toFixed(2)}% a.a
          </div>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-4">
        <div className="shrink-0 text-right text-[15px] font-semibold text-[#0C1A2A]">
          {brl(inv.valor)}
          <div className="text-xs font-normal text-slate-500">
            {inv.status}
          </div>
        </div>

        <div className="flex w-[66px] shrink-0 gap-1.5">
          <button
            className="grid h-[28px] w-[28px] place-items-center rounded-md border border-slate-300 bg-white text-[#0C1A2A] hover:bg-slate-50"
            title="Editar Investimento"
            onClick={() => onEdit(inv)}
          >
            <Pencil size={15} strokeWidth={2} />
          </button>
          <button
            className="grid h-[28px] w-[28px] place-items-center rounded-md border border-slate-300 bg-white text-[#0C1A2A] hover:bg-slate-50"
            title="Excluir Investimento"
            onClick={() => onDelete(inv)}
          >
            <Trash2 size={15} strokeWidth={2} />
          </button>
        </div>
      </div>
    </div>
  );
}

/* ================= Página ================= */
export default function ContaDetalhePage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation() as {
    state?: {
      account?: Account;
    };
  };

  const mockAccount = location.state?.account ?? findAcc(id ?? null);

  const [account, setAccount] = React.useState<Account>(mockAccount);

  const accId = id ?? mockAccount.id;
  const uid = React.useMemo(getUserId, []);
  const cacheKey = React.useMemo(() => txCacheKey(accId, uid), [accId, uid]);
  const saldoKey = React.useMemo(
    () => saldoCacheKey(accId, uid),
    [accId, uid]
  );
  const investKey = React.useMemo(
    () => investCacheKey(accId, uid),
    [accId, uid]
  );

  const initialTxList = React.useMemo(
    () => deserializeTx(safeLS(cacheKey)),
    [cacheKey]
  );
  const [txList, setTxList] = React.useState<Transaction[]>(initialTxList);

  const initialInvestments = React.useMemo(
    () => deserializeInvest(safeLS(investKey)),
    [investKey]
  );
  const [investmentsList, setInvestmentsList] = React.useState<Investimento[]>(
    initialInvestments.length > 0 ? initialInvestments : []
  );

  const [txToDelete, setTxToDelete] = React.useState<Transaction | null>(null);
  const [txToEdit, setTxToEdit] = React.useState<Transaction | null>(null);

  const [investToDelete, setInvestToDelete] =
    React.useState<Investimento | null>(null);
  const [investToEdit, setInvestToEdit] =
    React.useState<Investimento | null>(null);

  const [addModal, setAddModal] = React.useState<AddModalType>(null);
  const [categories, setCategories] = React.useState<Category[]>([]);

  const [saldoLocal, setSaldoLocal] = React.useState<number>(() => {
    const raw = safeLS(saldoKey);
    const n = toNumberSafe(raw);
    if (raw && Number.isFinite(n) && n !== 0) return Number(n.toFixed(2));
    return Number((mockAccount.saldo ?? 0).toFixed(2));
  });

  React.useEffect(() => {
    setLS(saldoKey, String(Number(saldoLocal.toFixed(2))));
  }, [saldoKey, saldoLocal]);

  React.useEffect(() => {
    setLS(cacheKey, serializeTx(txList));
  }, [cacheKey, txList]);

  React.useEffect(() => {
    setLS(investKey, serializeInvest(investmentsList));
  }, [investKey, investmentsList]);

  React.useEffect(() => {
    setLS(saldoKey, String(saldoLocal));

    const fetchData = async () => {
      try {
        const res = await fetch(`${API_BASE}/accounts/${accId}`, {
          headers: buildHeaders(),
        });
        const data = await safeJson(res);
        if (data) {
          if (data?.account) {
            const fromApi = normalizeAccountFromApi(data.account);
            setAccount((prev) => ({ ...prev, ...fromApi }));
            const s = toNumberSafe((data.account as any)?.saldo);
            if (Number.isFinite(s) && s !== 0) {
              const fixed = Number(s.toFixed(2));
              setSaldoLocal(fixed);
              setLS(saldoKey, String(fixed));
            }
          }
          if (Array.isArray(data?.transactions)) {
            const fromApiTx = data.transactions.map(normalizeTxFromApi);
            setTxList((prev) => {
              const merged = uniqMergeTx(prev, fromApiTx);
              setLS(cacheKey, serializeTx(merged));
              return merged;
            });
          }
        }
      } catch {
        console.warn(
          "Falha ao carregar conta/transações da API. Usando dados em cache/mock inicial."
        );
      }

      // NOVO: busca direta nas coleções de receitas / despesas
      try {
        const apiTx = await fetchTransactionsFromApi(uid, accId);
        if (apiTx.length > 0) {
          setTxList((prev) => {
            const merged = uniqMergeTx(prev, apiTx);
            setLS(cacheKey, serializeTx(merged));
            return merged;
          });
        }
      } catch {
        console.warn(
          "Falha ao carregar receitas/despesas da API. Mantendo apenas cache/mock."
        );
      }

      try {
        const investments = await fetchInvestmentsFromApi(uid, accId);

        if (investments !== null) {
          setInvestmentsList(investments);
        }
      } catch {
        console.warn("Falha de rede ao buscar investimentos.");
      }

      try {
        setCategories(await fetchCategoriesFromApi());
      } catch {
        setCategories([]);
      }
    };

    void fetchData();
  }, [accId, uid, cacheKey, saldoKey]);

  /* ======== Persistência no servidor (Receita/Despesa) ======== */
  async function persistTxOnServer(newTx: Transaction, novoSaldo: number) {
    const catObj = categories.find((c) => c.nome === newTx.categoria);
    const base = {
      _idUsuario: uid,
      _idContaBancaria: account.id,
      _idCategoria: catObj?.id,
      titulo: newTx.titulo,
      categoriaNome: newTx.categoria,
      data: new Date().toISOString(),
    };

    try {
      let resp: any = null;
      if (newTx.tipo === "DESPESA") {
        const body = {
          ...base,
          valorDespesa: newTx.valor,
          dataDespesa: base.data,
          tipo: "DESPESA",
          valor: newTx.valor,
        };
        resp = await postFirstOk(
          [
            `${API_BASE}/api/despesa`,
            `${API_BASE}/api/despesas`,
            `${API_BASE}/despesa`,
            `${API_BASE}/despesas`,
          ],
          body
        );
      } else {
        const body = {
          ...base,
          valorReceita: newTx.valor,
          dataReceita: base.data,
          tipo: "RECEITA",
          valor: newTx.valor,
        };
        resp = await postFirstOk(
          [
            `${API_BASE}/api/receita`,
            `${API_BASE}/api/receitas`,
            `${API_BASE}/receita`,
            `${API_BASE}/receitas`,
          ],
          body
        );
      }

      const saldoBack = extractSaldoFromResponse(resp);
      if (saldoBack != null) {
        const fixed = Number(saldoBack.toFixed(2));
        setSaldoLocal(fixed);
        setAccount((prev) => ({
          ...prev,
          saldo: fixed,
        }));
        return;
      }

      const delta = newTx.tipo === "DESPESA" ? -newTx.valor : newTx.valor;
      const patched = await patchSaldoDelta(account.id, delta, novoSaldo);
      if (patched != null) {
        const fixed = Number(patched.toFixed(2));
        setSaldoLocal(fixed);
        setAccount((prev) => ({
          ...prev,
          saldo: fixed,
        }));
      }

      const newId = extractCreatedId(resp);
      if (newId) {
        setTxList((prev) => {
          const updated = prev.map((t) =>
            t.id === newTx.id ? { ...t, id: newId } : t
          );
          setLS(cacheKey, serializeTx(updated));
          return updated;
        });
      }
    } catch (e: any) {
      console.error("Falha ao salvar transação:", e?.message || e);
      alert(
        "Não foi possível salvar no servidor agora. A transação continuará na tela."
      );
    }
  }

  /* ======== Ações de Transação (Receita/Despesa) ======== */
  const askDelete = (tx: Transaction) => setTxToDelete(tx);
  const cancelDelete = () => setTxToDelete(null);

  const confirmDelete = async () => {
    if (txToDelete) {
      setTxList((prev) => prev.filter((t) => t.id !== txToDelete.id));
      const delta =
        txToDelete.tipo === "DESPESA"
          ? txToDelete.valor
          : -txToDelete.valor;
      const novo = Number((saldoLocal + delta).toFixed(2));
      setSaldoLocal(novo);
      setAccount((prev) => ({
        ...prev,
        saldo: novo,
      }));
      setLS(saldoKey, String(novo));
      // DELETE no backend poderia ser implementado aqui (similar ao investimento)
    }
    setTxToDelete(null);
  };

  const askEdit = (tx: Transaction) => setTxToEdit(tx);
  const cancelEdit = () => setTxToEdit(null);

  const saveEdit = (updated: Transaction) => {
    setTxList((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    const before = txToEdit!;
    let delta = 0;
    if (before.tipo === "DESPESA")
      delta = before.valor - updated.valor;
    else delta = updated.valor - before.valor;
    const novo = Number((saldoLocal + delta).toFixed(2));
    setSaldoLocal(novo);
    setAccount((prev) => ({
      ...prev,
      saldo: novo,
    }));
    setLS(saldoKey, String(novo));
    setTxToEdit(null);
  };

  const openAddMenu = () => setAddModal("MENU");
  const handleSelectAdd = (type: AddActionType) => setAddModal(type);
  const cancelAddFlow = () => setAddModal(null);

  const addNewTransaction = (newTx: Transaction) => {
    setTxList((prev) => [newTx, ...prev]);
    const delta = newTx.tipo === "DESPESA" ? -newTx.valor : newTx.valor;
    const novo = Number((saldoLocal + delta).toFixed(2));
    setSaldoLocal(novo);
    setAccount((prev) => ({
      ...prev,
      saldo: novo,
    }));
    setLS(saldoKey, String(novo));
    void persistTxOnServer(newTx, novo);
    setAddModal(null);
  };

  /* ======== Ações de Investimento ======== */
  const askDeleteInvestment = (invest: Investimento) =>
    setInvestToDelete(invest);
  const cancelDeleteInvestment = () => setInvestToDelete(null);

  const confirmDeleteInvestment = async () => {
    if (investToDelete) {
      const deletedItem = investToDelete;

      const success = await deleteInvestmentOnServer(deletedItem, account.id);

      if (success) {
        setInvestmentsList((prev) =>
          prev.filter((i) => i.id !== deletedItem.id)
        );

        const fetchedSaldo = await patchSaldoDelta(account.id, 0);

        if (fetchedSaldo !== null) {
          const fixed = Number(fetchedSaldo.toFixed(2));
          setSaldoLocal(fixed);
          setAccount((prev) => ({ ...prev, saldo: fixed }));
        }
      }
    }
    setInvestToDelete(null);
  };

  const askEditInvestment = (invest: Investimento) =>
    setInvestToEdit(invest);
  const cancelEditInvestment = () => setInvestToEdit(null);

  const saveEditInvestment = (updated: Investimento) => {
    setInvestmentsList((prev) =>
      prev.map((i) => (i.id === updated.id ? updated : i))
    );
    setInvestToEdit(null);
  };

  const addNewInvestmentLocally = (newInvest: Investimento) => {
    setInvestmentsList((prev) => [newInvest, ...prev]);
  };

  const handleSuccessFlow = async (newInvest: Investimento) => {
    const fetchedSaldo = await patchSaldoDelta(account.id, 0);
    if (fetchedSaldo !== null) {
      const fixed = Number(fetchedSaldo.toFixed(2));
      setSaldoLocal(fixed);
      setAccount((prev) => ({ ...prev, saldo: fixed }));
    } else {
      const raw = safeLS(saldoKey);
      const n = toNumberSafe(raw);
      if (raw && !Number.isNaN(n)) {
        const fixed = Number(n.toFixed(2));
        setSaldoLocal(fixed);
        setAccount((prev) => ({ ...prev, saldo: fixed }));
      } else {
        alert(
          "Atenção: Saldo não pôde ser atualizado pelo servidor. Use o saldo atual do cache."
        );
      }
    }

    try {
      if (newInvest.id.startsWith("inv_")) {
        const newInvestments = await fetchInvestmentsFromApi(uid, accId);
        if (newInvestments !== null) {
          setInvestmentsList(newInvestments);
        }
      }
    } catch {
      // ignore
    }

    setAddModal(null);
  };

  const handleTransferSuccess = async () => {
    const fetchedSaldo = await patchSaldoDelta(account.id, 0);
    if (fetchedSaldo !== null) {
      const fixed = Number(fetchedSaldo.toFixed(2));
      setSaldoLocal(fixed);
      setAccount((prev) => ({ ...prev, saldo: fixed }));
    }
    setAddModal(null);
  };

  /* ================= Render = ================= */
  return (
    <section className="relative mx-auto min-h-screen w-full max-w-[1120px] px-6 pb-24 pt-6 md:pb-28">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="grid h-16 w-16 place-items-center rounded-full bg-[#0C1A2A]" />
          <h2 className="m-0 text-[22px] font-semibold leading-tight text-[#0C1A2A]">
            {account.banco}
          </h2>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-3 pl-4 shadow-sm md:w-56">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-sm text-slate-600">
              <Svg size={16} stroke="#667085" strokeWidth={1.6}>
                <circle cx="12" cy="12" r="7" />
                <path d="M9 12h6" />
                <path d="M9.5 9.5h5" />
                <path d="M9.5 14.5h5" />
              </Svg>
              <span>Saldo</span>
            </div>
            <div className="text-right text-lg font-semibold">
              {brl(saldoLocal)}
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-[#2680eb] bg-white p-4 shadow-sm">
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="flex items-center gap-2 text-sm">
            <InfoBox>
              <IcoBank />
            </InfoBox>
            <span className="text-slate-600">Banco:</span>
            <span className="font-medium">
              {account.instituicao ?? account.banco}
            </span>
          </div>

          <div className="flex items-center gap-2 text-sm">
            <InfoBox>
              <IcoStatus />
            </InfoBox>
            <span className="text-slate-600">Status:</span>
            <span className="font-medium">{account.status ?? "Ativa"}</span>
          </div>

          <div className="flex items-center gap-2 text-sm">
            <InfoBox>
              <IcoType />
            </InfoBox>
            <span className="text-slate-600">Tipo da Conta:</span>
            <span className="font-medium">{account.tipo}</span>
          </div>

          <div className="flex items-center gap-2 text-sm">
            <InfoBox>
              <IcoCalendar />
            </InfoBox>
            <span className="text-slate-600">Data de Cadastro:</span>
            <span className="font-medium">
              {account.cadastro
                ? dstr(new Date(account.cadastro))
                : "10/10/2025"}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-8">
        {investmentsList.length > 0
          ? investmentsList.map((inv) => (
              <InvestmentItem
                key={inv.id}
                inv={inv}
                onEdit={askEditInvestment}
                onDelete={askDeleteInvestment}
              />
            ))
          : null}

        {txList.map((tx) => {
          const isOut = tx.tipo === "DESPESA";
          const color = isOut ? RED : GREEN;

          const LeftGlyph =
            tx.titulo === "Internet" ? (
              <IconGlobeWhite />
            ) : tx.titulo === "Recarga" ? (
              <IconPhoneWhite />
            ) : (
              <IconMoneyWhite />
            );

          const Arrow = isOut ? (
            <IconArrowDown color={color} />
          ) : (
            <IconArrowUp color={color} />
          );

          return (
            <React.Fragment key={tx.id}>
              <div
                className={`mb-2 rounded-xl border ${
                  isOut
                    ? "border-slate-200 bg-white"
                    : "border-green-300 bg-green-50/80"
                } px-3 py-2.5 shadow-sm`}
              >
                <div className="flex items-center gap-3">
                  <div className="flex shrink-0 items-center gap-2">
                    <RoundBadge color={color}>{LeftGlyph}</RoundBadge>
                    <div className="-ml-1">{Arrow}</div>
                  </div>

                  <div className="min-w-0 flex-1">
                    <div
                      className="truncate text-[15px] font-medium"
                      style={{
                        color,
                      }}
                    >
                      {tx.titulo}
                    </div>
                  </div>

                  <div
                    className="mr-2 shrink-0 text-[15px] font-semibold"
                    style={{
                      color,
                    }}
                  >
                    {brl(tx.valor)}
                  </div>

                  <div className="flex w-[96px] shrink-0 flex-col items-end gap-1">
                    <div className="text-[12px] leading-none text-slate-500">
                      {dstr(tx.data)}
                    </div>

                    <div className="flex gap-1.5">
                      <button
                        className="grid h-[28px] w-[28px] place-items-center rounded-md border border-slate-300 bg-white text-[#0C1A2A] hover:bg-slate-50"
                        title="Editar"
                        onClick={() => askEdit(tx)}
                      >
                        <Pencil size={15} strokeWidth={2} />
                      </button>
                      <button
                        className="grid h-[28px] w-[28px] place-items-center rounded-md border border-slate-300 bg-white text-[#0C1A2A] hover:bg-slate-50"
                        title="Excluir"
                        onClick={() => askDelete(tx)}
                      >
                        <Trash2 size={15} strokeWidth={2} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </React.Fragment>
          );
        })}
      </div>

      <button
        onClick={() =>
          window.history.length > 1 ? navigate(-1) : navigate("/contas")
        }
        title="Voltar para Contas"
        className="absolute bottom-4 left-6 z-[60] grid h-10 w-10 place-items-center rounded-md border border-[#0C1A2A] bg-[#0C1A2A] text-white shadow-xl hover:brightness-110"
        aria-label="Voltar para Contas"
      >
        <ArrowLeft size={18} />
      </button>

      <button
        onClick={openAddMenu}
        title="Nova Transação"
        className="fixed bottom-4 right-4 z-[60] grid h-10 w-10 place-items-center rounded-md border border-[#0C1A2A] bg-[#0C1A2A] text-white shadow-xl hover:brightness-110"
        aria-label="Nova transação"
      >
        <Plus size={18} />
      </button>

      <>
        {txToEdit ? (
          <EditModal
            tx={txToEdit}
            account={account}
            onCancel={cancelEdit}
            onSave={saveEdit}
            categories={categories}
          />
        ) : null}
        {txToDelete ? (
          <DeleteModal
            account={account}
            tx={txToDelete}
            onCancel={cancelDelete}
            onConfirm={confirmDelete}
          />
        ) : null}

        {investToEdit ? (
          <EditInvestModal
            invest={investToEdit}
            onCancel={cancelEditInvestment}
            onSave={saveEditInvestment}
          />
        ) : null}
        {investToDelete ? (
          <DeleteInvestModal
            invest={investToDelete}
            onCancel={cancelDeleteInvestment}
            onConfirm={confirmDeleteInvestment}
          />
        ) : null}

        {addModal === "MENU" ? (
          <AddMenuModal onSelect={handleSelectAdd} onClose={cancelAddFlow} />
        ) : null}
        {addModal === "RECEITA" || addModal === "DESPESA" ? (
          <AddIncomeExpenseModal
            kind={addModal === "RECEITA" ? "RECEITA" : "DESPESA"}
            account={account}
            onCancel={cancelAddFlow}
            onAdd={addNewTransaction}
            categories={categories}
          />
        ) : null}
        {addModal === "TRANSFERENCIA" ? (
          <AddTransferModal
            account={account}
            onCancel={cancelAddFlow}
            onConfirm={handleTransferSuccess}
          />
        ) : null}
        {addModal === "INVESTIMENTO" ? (
          <AddInvestModal
            account={account}
            onCancel={cancelAddFlow}
            onConfirm={handleSuccessFlow}
            categories={categories}
            onAddLocalInvest={addNewInvestmentLocally}
          />
        ) : null}
      </>
    </section>
  );
}
