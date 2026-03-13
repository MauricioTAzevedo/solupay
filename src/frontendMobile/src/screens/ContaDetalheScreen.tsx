// src/screens/ContaDetalheScreen.tsx
import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  FlatList,
  Modal,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  StatusBar,
  Alert,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import api from "../services/api";

// TIPOS - MANTIDOS PARA CONSISTÊNCIA
type RootStackParamList = {
  Home: undefined;
  ContaDetalhe: { id: string };
};

type Props = NativeStackScreenProps<RootStackParamList, "ContaDetalhe">;

type Conta = {
  id: string;
  banco: string;
  tipo: "Corrente" | "Poupança" | "Salário" | "Outros";
  status: "Ativa" | "Encerrada";
  dataCadastro: string;
  saldo: number;
  cor: "navy" | "red" | "green";
};

type Lancamento = {
  id: string;
  tipo: "receita" | "despesa";
  titulo: string;
  valor: number;
  data: string;
  categoria?: string;
  // NOVO CAMPO: Adicionado para armazenar o rendimento do investimento
  rendimento?: number; 
};

type Categoria = {
  id: string;
  nome: string;
  tipo?: string;
};

// CONSTANTES DE COR
const C = {
  navy: "#0B1C33",
  red: "#C51616",
  green: "#42B46B",
  border: "#E7ECF3",
  text: "#0C1A2A",
  sub: "#5B6472",
  ok: "#2E7D32",
  card: "#FFFFFF",
};

//  chave base para armazenar lançamentos localmente por conta ***
const STORAGE_KEY_PREFIX = "conta_lancamentos_";

// =========================================================================
// FUNÇÕES DE UTILIDADE E API (NORMALIZAÇÃO, HEADERS, POST/DELETE)
// =========================================================================

function brl(v: number) {
  return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function shortDate(input: string) {
  if (!input) return "";
  const d = new Date(input);
  if (Number.isNaN(d.getTime())) return input;
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yy = String(d.getFullYear()).slice(-2);
  return `${dd}/${mm}/${yy}`;
}


function getIconName(titulo: string): keyof typeof Ionicons.glyphMap {
  const normalizedTitulo = titulo.toLowerCase();
  if (normalizedTitulo.includes("internet") || normalizedTitulo.includes("serviços")) {
    return "globe-outline";
  }
  if (normalizedTitulo.includes("recarga") || normalizedTitulo.includes("telefone")) {
    return "phone-portrait-outline";
  }
  if (normalizedTitulo.includes("investimento") || normalizedTitulo.includes("aplicação")) {
    return "stats-chart-outline";
  }
  return "cash-outline";
}

function toNumberSafe(v: any): number {
  if (v == null) return 0;
  if (typeof v === "number") return v;
  if (typeof v === "string") {
    // Remove pontos (milhares) e substitui vírgula (decimal) por ponto
    const n = Number(v.replace(/\./g, "").replace(",", "."));
    return Number.isNaN(n) ? 0 : n;
  }
  if (typeof v === "object" && v && "$numberDecimal" in (v as any)) {
    const dec = (v as { $numberDecimal?: string }).$numberDecimal;
    if (dec) {
      const n = Number(dec.replace(/\./g, "").replace(",", "."));
      return Number.isNaN(n) ? 0 : n;
    }
  }
  return 0;
}

function mapTipoConta(apiTipo?: string): Conta["tipo"] {
  if (!apiTipo) return "Corrente";
  const t = apiTipo.toLowerCase();
  if (t.includes("poup")) return "Poupança";
  if (t.includes("sal")) return "Salário";
  if (t.includes("corr")) return "Corrente";
  return "Outros";
}

function mapStatus(apiStatus?: string): Conta["status"] {
  if (!apiStatus) return "Ativa";
  const s = apiStatus.toLowerCase();
  if (s.startsWith("i") || s.startsWith("e")) return "Encerrada";
  return "Ativa";
}

function mapCorFromHex(hex?: string): Conta["cor"] {
  if (!hex) return "navy";
  const h = hex.toLowerCase();
  if (h.includes("c62828") || h.includes("c51616") || h.includes("ff0000"))
    return "red";
  if (h.includes("2e7d32") || h.includes("42b46b") || h.includes("00ff00"))
    return "green";
  return "navy";
}

type ApiAccountLike = Partial<{
  _id: string;
  id: string;
  banco: string;
  instituicao: string;
  tipo: string;
  saldo: number | string | { $numberDecimal?: string };
  status: string;
  cadastro: string;
  dataCadastro: string;
  color: string;
}>;

function normalizeContaFromApi(a: any): Conta {
  const acc = (a ?? {}) as ApiAccountLike;
  const saldo = toNumberSafe(acc.saldo);

  let dataCadastro = acc.dataCadastro || acc.cadastro || "";
  if (dataCadastro && /^\d{2}\/\d{2}\/\d{4}$/.test(dataCadastro)) {
    const [dd, mm, yyyy] = dataCadastro.split("/");
    dataCadastro = `${yyyy}-${mm}-${dd}T00:00:00.000Z`;
  }
  if (!dataCadastro) dataCadastro = new Date().toISOString();

  return {
    id: String(acc._id ?? acc.id ?? ""),
    banco: acc.banco ?? acc.instituicao ?? "Conta",
    tipo: mapTipoConta(acc.tipo),
    status: mapStatus(acc.status),
    dataCadastro,
    saldo: Number.isFinite(saldo) ? saldo : 0,
    cor: mapCorFromHex(acc.color),
  };
}

type ApiTxLike = Partial<{
  _id: string;
  id: string;
  idLancamento: string;
  _idLancamento: string;
  idReceita: string;
  idDespesa: string;
  lancamentoId: string;
  tipo: string;
  titulo: string;
  valor: any;
  valorReceita: any;
  valorDespesa: any;
  valorTransacao: any;
  valorInvestimento: any;
  valorLancamento: any;
  data: string | Date;
  dataDespesa: string | Date;
  dataReceita: string | Date;
  categoria: any;
  categoriaNome: string;
  contaBancaria: string;
  _idContaBancaria: string;
  // Campos para rendimento em possíveis retornos da API
  rendimento: any;
  _rendimento: any;
}>;

// helper para descobrir melhor o ID verdadeiro do lançamento
function pickLancamentoId(tx: ApiTxLike): string {
  const candidates = [
    tx._id,
    tx.id,
    tx.idLancamento,
    tx._idLancamento,
    tx.idReceita,
    tx.idDespesa,
    tx.lancamentoId,
  ];
  for (const c of candidates) {
    if (c) return String(c);
  }
  
  return `${Date.now()}_${Math.random()}`;
}

// >LER valor e categoria de vários campos para manter dados salvos na tela
function normalizeTxFromApi(t: any): Lancamento {
  const tx = (t ?? {}) as ApiTxLike;

  const tipoApi = (tx.tipo || "").toString().toUpperCase();

  let tipo: "receita" | "despesa";
  if (tipoApi === "RECEITA" || tipoApi === "R") tipo = "receita";
  else if (tipoApi === "DESPESA" || tipoApi === "D") tipo = "despesa";
  else if (tx.valorDespesa !== undefined) tipo = "despesa";
  else if (tx.valorReceita !== undefined) tipo = "receita";
  else tipo = "despesa";

  const valorRaw =
    tx.valor ??
    tx.valorReceita ??
    tx.valorDespesa ??
    (tx as any).valorTransacao ??
    (tx as any).valorInvestimento ??
    (tx as any).valorLancamento;

  const valor = toNumberSafe(valorRaw);

  const rawData =
    tx.data ?? tx.dataReceita ?? tx.dataDespesa ?? new Date().toISOString();
  const d = new Date(rawData as any);
  const dataIso = Number.isNaN(d.getTime())
    ? new Date().toISOString()
    : d.toISOString();

  let categoria: string | undefined;
  if (typeof tx.categoria === "string") {
    categoria = tx.categoria;
  } else if (tx.categoria && typeof tx.categoria === "object") {
    const obj: any = tx.categoria;
    categoria = obj.nome || obj.descricao || obj.label;
  }
  if (!categoria && tx.categoriaNome) categoria = tx.categoriaNome;

  const id = pickLancamentoId(tx);
  
  // Inclui rendimento se for um campo válido
  const rendimento = toNumberSafe(tx.rendimento ?? t?._rendimento ?? t?.rendimento);

  return {
    id,
    tipo,
    titulo: tx.titulo ?? (tipo === "receita" ? "Receita" : "Despesa"),
    valor: Number.isFinite(valor) ? valor : 0,
    data: dataIso,
    categoria: categoria || undefined,
    rendimento: rendimento > 0 ? rendimento : undefined,
  };
}

type CategoriaApiLike = Partial<{
  _id: string;
  id: string;
  nomeCategoria: string;
  nome: string;
  descricao: string;
  tipoCategoria: string;
  tipo: string;
}>;

function normalizeCategoriaFromApi(raw: any): Categoria {
  const c = (raw ?? {}) as CategoriaApiLike;
  const nome = c.nomeCategoria ?? c.nome ?? c.descricao ?? "Categoria";
  const tipo = c.tipoCategoria ?? c.tipo;
  return {
    id: String(c._id ?? c.id ?? nome),
    nome,
    tipo: tipo ?? "",
  };
}

// ---- helpers para relacionar lançamentos x conta ----------

function getContaIdFromTx(item: any): string {
  if (!item || typeof item !== "object") return "";

  const ref =
    item._idContaBancaria ??
    item.idContaBancaria ??
    item.contaBancariaId ??
    item.conta_bancaria ??
    item.contaBancaria ??
    item._idConta ??
    item.idConta ??
    item.id_conta ??
    item.contaId ??
    item.conta_id ??
    item.conta ??
    item.contaDestino ??
    item.contaOrigem ??
    "";

  if (typeof ref === "string") return ref;

  if (ref && typeof ref === "object") {
    return String(
      ref._id ??
        ref.id ??
        ref.idConta ??
        ref.contaId ??
        ref._idContaBancaria ??
        ""
    );
  }

  return "";
}

// pega lançamentos que vierem dentro do objeto da conta
function extractLancamentosFromAccount(rawAccount: any): Lancamento[] {
  if (!rawAccount || typeof rawAccount !== "object") return [];

  const campos = [
    "lancamentos",
    "lançamentos",
    "transacoes",
    "transações",
    "movimentacoes",
    "movimentos",
    "receitas",
    "despesas",
    "itens",
  ];

  const result: Lancamento[] = [];
  const seen = new Set<string>();

  for (const campo of campos) {
    const arr = (rawAccount as any)[campo];
    if (!Array.isArray(arr)) continue;

    for (const item of arr) {
      const lanc = normalizeTxFromApi(item);
      if (!seen.has(lanc.id)) {
        result.push(lanc);
        seen.add(lanc.id);
      }
    }
  }

  result.sort(
    (a, b) => new Date(b.data).getTime() - new Date(a.data).getTime()
  );
  return result;
}

// ------------------------------------------------------------------------

function extractSaldoFromResponse(resp: any): number | null {
  if (!resp || typeof resp !== "object") return null;
  const candidates = [
    resp?.contaAfter?.saldo?.$numberDecimal,
    resp?.contaAfter?.saldo,
    resp?.conta?.saldo?.$numberDecimal,
    resp?.conta?.saldo,
    resp?.saldo,
    resp?.novoSaldo,
    resp?.saldoAtual,
  ];
  for (const c of candidates) {
    if (c === undefined || c === null) continue;
    const n = toNumberSafe(c);
    if (Number.isFinite(n) && n !== 0) return n;
  }
  return null;
}

function extractCreatedId(resp: any): string | null {
  if (!resp || typeof resp !== "object") return null;

  const candidates = [
    resp?._id,
    resp?.id,
    resp?.idLancamento,
    resp?._idLancamento,
    resp?.idReceita,
    resp?.idDespesa,
    resp?.data?._id,
    resp?.data?.id,
    resp?.data?.idLancamento,
    resp?.receita?._id,
    resp?.receita?.id,
    resp?.despesa?._id,
    resp?.despesa?.id,
    Array.isArray(resp?.items) ? resp.items[0]?._id : null,
  ];

  for (const c of candidates) {
    if (c) return String(c);
  }
  return null;
}

async function getUserIdFromStorage(): Promise<string> {
  try {
    const keys = ["userId", "uid", "uidUsuario", "usuarioId"];
    const entries = await AsyncStorage.multiGet(keys);
    for (const [, value] of entries) {
      if (value) return value;
    }

    const rawUser = await AsyncStorage.getItem("user");
    if (rawUser) {
      const u = JSON.parse(rawUser);
      const found =
        u?._id || u?.id || u?.userId || u?.uid || u?.usuarioId || u?.idUsuario;
      if (found) return String(found);
    }

    const allKeys = await AsyncStorage.getAllKeys();
    const userLikeKeys = allKeys.filter((k) =>
      k.toLowerCase().includes("user")
    );
    if (userLikeKeys.length > 0) {
      const pairs = await AsyncStorage.multiGet(userLikeKeys);
      for (const [, value] of pairs) {
        if (!value) continue;
        try {
          const obj = JSON.parse(value);
          const found =
            obj?._id ||
            obj?.id ||
            obj?.userId ||
            obj?.uid ||
            obj?.usuarioId ||
            obj?.idUsuario;
          if (found) return String(found);
        } catch {
          return String(value);
        }
      }
    }
  } catch (e) {
    console.log("Erro ao buscar userId no AsyncStorage:", e);
  }
  return "";
}

async function getAuthHeaders(): Promise<Record<string, string>> {
  try {
    const entries = await AsyncStorage.multiGet(["token", "jwt", "authToken"]);
    const map: Record<string, string> = {};
    entries.forEach(([key, value]) => {
      if (value) map[key] = value;
    });

    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    const token = map.token || map.jwt || map.authToken;
    const uid = await getUserIdFromStorage();

    if (token) headers.Authorization = `Bearer ${token}`;
    if (uid) headers["x-user-id"] = uid;

    return headers;
  } catch (e) {
    console.log("Erro ao ler credenciais do AsyncStorage:", e);
    return { "Content-Type": "application/json" };
  }
}

async function postFirstOk(
  urls: string[],
  body: any,
  extraHeaders?: Record<string, string>
): Promise<any> {
  let lastError: any;

  const baseHeaders: Record<string, string> = {
    "Content-Type": "application/json",
  };

  const headers: Record<string, string> = {
    ...baseHeaders,
    ...(extraHeaders || {}),
  };

  for (const url of urls) {
    try {
      console.log(`LOG Tentando POST em: ${url}`);

      const debugHeaders = {
        hasToken: !!headers.Authorization,
        hasUserId: !!headers["x-user-id"],
        url: url,
      };
      console.log(`LOG 🔐 Headers: ${JSON.stringify(debugHeaders)}`);

      const resp = await api.post(url, body, { headers });

      if (resp.status >= 200 && resp.status < 300) {
        console.log(`LOG Sucesso em: ${url}`);
        return resp.data;
      }
    } catch (e: any) {
      console.log(
        `LOG Erro em ${url}: ${JSON.stringify(e?.response?.data) || e.message}`
      );
      lastError = e;
    }
  }

  throw lastError || new Error("Falha ao salvar no servidor.");
}

async function deleteFirstOk(
  urls: string[],
  extraHeaders?: Record<string, string>
): Promise<boolean> {
  let lastError: any;
  for (const url of urls) {
    try {
      console.log(`LOG Tentando DELETE em: ${url}`);
      const resp = await api.delete(url, { headers: extraHeaders });
      if (resp.status >= 200 && resp.status < 300) {
        console.log(`LOG Sucesso na exclusão em: ${url}`);
        return true;
      }
    } catch (e: any) {
      console.log(
        `LOG Erro no DELETE em ${url}: ${
          e?.response?.data ? JSON.stringify(e.response.data) : e.message
        }`
      );
      lastError = e;
    }
  }
  throw lastError || new Error("Falha ao excluir no servidor.");
}

// BUSCA LANÇAMENTOS NAS ROTAS
async function loadLancamentosFromApi(
  contaId: string,
  headers: Record<string, string>
): Promise<Lancamento[]> {
  const lancamentos: Lancamento[] = [];
  const processedIds = new Set<string>();

  try {
    const rotas = [
      `/api/transacoes/conta/${contaId}`,
      `/transacoes/conta/${contaId}`,
      `/api/lancamentos/conta/${contaId}`,
      `/lancamentos/conta/${contaId}`,
      `/api/contas/${contaId}/lancamentos`,
      `/api/contas/${contaId}/transacoes`,
      `/contas/${contaId}/lancamentos`,
      `/contas/${contaId}/transacoes`,
      `/api/contas/${contaId}/receitas`,
      `/api/contas/${contaId}/despesas`,
      "/api/transacoes",
      "/transacoes",
      "/api/lancamentos",
      "/lancamentos",
      "/api/receitas",
      "/receitas",
      "/api/despesas",
      "/despesas",
    ];

    for (const url of rotas) {
      try {
        const resp = await api.get<any>(url, { headers });
        const data = resp.data;

        let listaRaw: any[] = [];
        if (Array.isArray(data)) {
          listaRaw = data;
        } else if (data && typeof data === "object") {
          listaRaw =
            data.transacoes ||
            data.lancamentos ||
            data.movimentacoes ||
            data.items ||
            data.data ||
            data.receitas ||
            data.despesas ||
            [];
        }

        if (!listaRaw.length) continue;

        const isReceitaDespesaRoute =
          url.includes("receita") || url.includes("despesa");

        const transacoesDaConta = listaRaw.filter((item: any) => {
          const itemContaId = getContaIdFromTx(item);
          return (
            itemContaId === String(contaId) ||
            (!itemContaId && isReceitaDespesaRoute) ||
            (!itemContaId && url.includes(`/conta/${contaId}`))
          );
        });

        transacoesDaConta.forEach((transacao: any) => {
          const lanc = normalizeTxFromApi(transacao);
          if (!processedIds.has(lanc.id)) {
            lancamentos.push(lanc);
            processedIds.add(lanc.id);
          }
        });
      } catch {
        // Ignora erros de rotas que não existem
      }
    }

    lancamentos.sort(
      (a, b) => new Date(b.data).getTime() - new Date(a.data).getTime()
    );
  } catch (e) {
    console.log("Erro geral ao buscar lançamentos:", e);
  }

  return lancamentos;
}

// carregar e salvar lançamentos localmente por conta ***

async function loadLancamentosFromStorage(contaId: string): Promise<Lancamento[]> {
  try {
    const key = `${STORAGE_KEY_PREFIX}${contaId}`;
    const raw = await AsyncStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as Lancamento[];
  } catch (e) {
    console.log("Erro ao ler lançamentos do AsyncStorage:", e);
    return [];
  }
}

async function saveLancamentosToStorage(contaId: string, itens: Lancamento[]) {
  try {
    const key = `${STORAGE_KEY_PREFIX}${contaId}`;
    await AsyncStorage.setItem(key, JSON.stringify(itens));
  } catch (e) {
    console.log("Erro ao salvar lançamentos no AsyncStorage:", e);
  }
}

async function loadCategoriasFromApi(): Promise<{
  receita: Categoria[];
  despesa: Categoria[];
}> {
  const headers = await getAuthHeaders();

  const urls = ["/api/categorias", "/categorias", "/api/categories", "/categories"];

  for (const url of urls) {
    try {
      const resp = await api.get<any>(url, { headers });
      const data = resp.data;

      let listaRaw: any[] = [];
      if (Array.isArray(data)) {
        listaRaw = data;
      } else if (data && typeof data === "object") {
        listaRaw =
          data.categorias || data.categories || data.items || data.data || [];
      }

      if (listaRaw.length > 0) {
        const cats = listaRaw.map(normalizeCategoriaFromApi);

        const receita = cats.filter((c) => {
          const tipo = (c.tipo || "").toUpperCase();
          if (!c.tipo) return true;
          return (
            tipo.includes("RECEITA") ||
            tipo.includes("INCOME") ||
            tipo.includes("ENTRADA")
          );
        });

        const despesa = cats.filter((c) => {
          const tipo = (c.tipo || "").toUpperCase();
          if (!c.tipo) return true;
          return (
            tipo.includes("DESPESA") ||
            tipo.includes("EXPENSE") ||
            tipo.includes("SAIDA")
          );
        });

        if (receita.length === 0 && despesa.length === 0) {
          return { receita: cats, despesa: cats };
        }

        return { receita, despesa };
      }
    } catch (e) {
      // Ignora erro e tenta próxima rota
    }
  }

  // Fallback com categorias padrão se a API não responder
  return {
    receita: [
      { id: "1", nome: "Salário", tipo: "RECEITA" },
      { id: "2", nome: "Vale Alimentação", tipo: "RECEITA" },
      { id: "3", nome: "Freelance", tipo: "RECEITA" },
      { id: "4", nome: "Investimentos", tipo: "RECEITA" },
      { id: "5", nome: "Outros", tipo: "RECEITA" },
    ],
    despesa: [
      { id: "6", nome: "Alimentação", tipo: "DESPESA" },
      { id: "7", nome: "Transporte", tipo: "DESPESA" },
      { id: "8", nome: "Moradia", tipo: "DESPESA" },
      { id: "9", nome: "Saúde", tipo: "DESPESA" },
      { id: "10", nome: "Lazer", tipo: "DESPESA" },
      { id: "11", nome: "Educação", tipo: "DESPESA" },
      { id: "12", nome: "Outros", tipo: "DESPESA" },
    ],
  };
}

// ---- lê conta + lançamentos embutidos + lançamentos de rotas ----
async function loadAccountFromApi(
  id: string
): Promise<{ conta: Conta; itens: Lancamento[] } | null> {
  const headers = await getAuthHeaders();

  const contaUrls = [
    `/api/contas/${id}`,
    `/contas/${id}`,
    `/api/accounts/${id}`,
    `/accounts/${id}`,
  ];
  let rawAccount: any = null;

  // Tenta buscar a conta pelo ID
  for (const url of contaUrls) {
    try {
      const resp = await api.get<any>(url, { headers });
      const data = resp.data;
      if (data && typeof data === "object") {
        rawAccount = data.conta || data.account || data.data || data;
        if (rawAccount) break;
      }
    } catch {
      // Ignora erro e tenta próxima URL
    }
  }

  // Se não encontrou pelo ID, tenta buscar na lista de todas as contas
  if (!rawAccount) {
    const listaUrls = ["/api/contas", "/contas", "/api/accounts", "/accounts"];
    for (const url of listaUrls) {
      try {
        const resp = await api.get<any>(url, { headers });
        const data = resp.data;

        let listaRaw: any[] = [];
        if (Array.isArray(data)) {
          listaRaw = data;
        } else if (data && typeof data === "object") {
          listaRaw =
            data.contas || data.accounts || data.items || data.data || [];
        }

        rawAccount = listaRaw.find(
          (acc: any) => String(acc._id ?? acc.id) === String(id)
        ) as ApiAccountLike | undefined;

        if (rawAccount) break;
      } catch {
        // Ignora erro e tenta próxima URL
      }
    }
  }

  if (!rawAccount) return null;

  const contaNorm = normalizeContaFromApi(rawAccount);

  // Extrai lançamentos que vieram dentro do objeto da conta
  const nestedLancs = extractLancamentosFromAccount(rawAccount);

  // Busca lançamentos em rotas dedicadas
  const apiLancs = await loadLancamentosFromApi(contaNorm.id || id, headers);

  const itens: Lancamento[] = [];
  const seen = new Set<string>();

  [...nestedLancs, ...apiLancs].forEach((l) => {
    if (!seen.has(l.id)) {
      itens.push(l);
      seen.add(l.id);
    }
  });

  itens.sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime());

  return { conta: contaNorm, itens };
}

// =========================================================================
// COMPONENTE PRINCIPAL
// =========================================================================

export default function ContaDetalheScreen({ route }: Props) {
  const { id } = route.params;

  const [loading, setLoading] = useState(true);
  const [conta, setConta] = useState<Conta | null>(null);
  const [itens, setItens] = useState<Lancamento[]>([]);

  const [categoriasReceita, setCategoriasReceita] = useState<Categoria[]>([]);
  const [categoriasDespesa, setCategoriasDespesa] = useState<Categoria[]>([]);

  // Estados de modais e dados de edição/adição
  const [showEdit, setShowEdit] = useState(false);
  const [showEditDesp, setShowEditDesp] = useState(false);
  const [showTransfer, setShowTransfer] = useState(false);
  const [showDelete, setShowDelete] = useState(false);
  const [current, setCurrent] = useState<Lancamento | null>(null);

  const [showAddMenu, setShowAddMenu] = useState(false);
  const [showAddReceita, setShowAddReceita] = useState(false);
  const [showAddDespesa, setShowAddDespesa] = useState(false);
  const [showAddTransfer, setShowAddTransfer] = useState(false);
  const [showAddInvest, setShowAddInvest] = useState(false);

  const [valorEdit, setValorEdit] = useState("");
  const [categoriaEdit, setCategoriaEdit] = useState("");
  const [contaEdit, setContaEdit] = useState<string>("");

  const [valorDesp, setValorDesp] = useState("");
  const [categoriaDesp, setCategoriaDesp] = useState("");

  const [origem, setOrigem] = useState<string>("");
  const [destino, setDestino] = useState<string>("");
  const [valorTransf, setValorTransf] = useState("");

  const [invConta, setInvConta] = useState<string>(""); 
  const [invObjetivo, setInvObjetivo] = useState<string>("");
  const [invTipo, setInvTipo] = useState<string>("");
  const [invVenc, setInvVenc] = useState<string>(""); // MM/AAAA
  const [invValor, setInvValor] = useState<string>("");
  const [invRend, setInvRend] = useState<string>(""); // Rendimento

  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [showContaMenu, setShowContaMenu] = useState(false);
  const [showCategoriaReceitaMenu, setShowCategoriaReceitaMenu] =
    useState(false);
  const [showCategoriaDespesaMenu, setShowCategoriaDespesaMenu] =
    useState(false);
  // NOVO ESTADO: Controla a visibilidade do dropdown de Tipo de Investimento
  const [showCategoriaInvestimentoMenu, setShowCategoriaInvestimentoMenu] =
    useState(false);

  // Constantes mockadas
  const contasDisponiveis = ["Banco A", "Banco B", "Banco C"];
  const tiposInv = ["CDB", "LCA", "LCI", "Tesouro", "Ações", "FII"]; // Usado como lista

  const reloadAccountData = async () => {
    try {
      setLoading(true);

      // carrega o cache local de lançamentos dessa conta
      const [accResult, catResult, localLancs] = await Promise.all([
        loadAccountFromApi(id),
        loadCategoriasFromApi(),
        loadLancamentosFromStorage(id),
      ]);

      let baseItens: Lancamento[] = [];

      if (accResult) {
        setConta(accResult.conta);
        baseItens = accResult.itens;
      } else {
        setConta((prev) =>
          prev ?? {
            id,
            banco: "Conta",
            tipo: "Corrente",
            status: "Ativa",
            dataCadastro: new Date().toISOString(),
            saldo: 0,
            cor: "navy",
          }
        );
        baseItens = [];
      }

      // mescla lançamentos vindos da API com os salvos localmente
      const merged: Lancamento[] = [];
      const seen = new Set<string>();

      baseItens.forEach((l) => {
        merged.push(l);
        seen.add(l.id);
      });

      localLancs.forEach((l) => {
        if (!seen.has(l.id)) {
          merged.push(l);
          seen.add(l.id);
        }
      });

      merged.sort(
        (a, b) => new Date(b.data).getTime() - new Date(a.data).getTime()
      );

      setItens(merged);

      setCategoriasReceita(catResult.receita);
      setCategoriasDespesa(catResult.despesa);
    } catch (e) {
      console.error("Erro ao recarregar conta/categorias:", e);
      if (!conta) {
        setConta({
          id,
          banco: "Conta",
          tipo: "Corrente",
          status: "Ativa",
          dataCadastro: new Date().toISOString(),
          saldo: 0,
          cor: "navy",
        });
      }

      const localLancs = await loadLancamentosFromStorage(id);
      setItens(localLancs);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    reloadAccountData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  // Salva lançamentos localmente sempre que o estado 'itens' ou 'conta' muda.
  useEffect(() => {
    if (!conta) return;
    saveLancamentosToStorage(conta.id, itens);
  }, [itens, conta?.id]);

  const receitaChipLabels = useMemo(() => {
    return categoriasReceita.length > 0
      ? [...new Set(categoriasReceita.map((c) => c.nome))]
      : ["Salário", "Vale Alimentação", "Outros"];
  }, [categoriasReceita]);

  const despesaChipLabels = useMemo(() => {
    return categoriasDespesa.length > 0
      ? [...new Set(categoriasDespesa.map((c) => c.nome))]
      : ["Alimentação", "Serviços", "Transporte", "Outros"];
  }, [categoriasDespesa]);

  const grupos = useMemo(() => {
    const byDay: Record<string, Lancamento[]> = {};
    itens.forEach((l) => {
      const k = shortDate(l.data);
      byDay[k] = byDay[k] || [];
      byDay[k].push(l);
    });
    const order = Object.keys(byDay).sort((a, b) => {
      const [da, ma, ya] = a.split("/").map(Number);
      const [db, mb, yb] = b.split("/").map(Number);
      // Cria datas do ano 20xx para garantir ordenação correta
      const dateA = new Date(2000 + ya, ma - 1, da).getTime();
      const dateB = new Date(2000 + yb, mb - 1, db).getTime();
      return dateB - dateA;
    });
    return order.map((dt) => ({ dt, itens: byDay[dt] }));
  }, [itens]);

  function abrirEditarItem(item: Lancamento) {
    setCurrent(item);
    if (item.tipo === "receita") {
      setValorEdit(item.valor.toString().replace(".", ","));
      setCategoriaEdit(item.categoria ?? receitaChipLabels[0] ?? "");
      setContaEdit(conta?.banco ?? "");
      setShowEdit(true);
    } else {
      setValorDesp(item.valor.toString().replace(".", ","));
      setCategoriaDesp(item.categoria ?? despesaChipLabels[0] ?? "");
      setContaEdit(conta?.banco ?? "");
      setShowEditDesp(true);
    }
  }

  function abrirExcluir(item: Lancamento) {
    setCurrent(item);
    setShowDelete(true);
  }

  // ====================
  // FUNÇÕES DE PERSISTÊNCIA
  // ====================

  async function confirmarEditarReceita() {
    if (!current || !conta) return;
    try {
      setSaving(true);
      const valorAntes = current.valor;
      const valor = toNumberSafe(valorEdit);
      const delta = valor - valorAntes;
      const novoSaldo = Number((conta.saldo + delta).toFixed(2));

      setItens((prev) =>
        prev.map((l) =>
          l.id === current.id
            ? { ...l, valor, categoria: categoriaEdit || undefined }
            : l
        )
      );
      setConta((prev) => (prev ? { ...prev, saldo: novoSaldo } : prev));

      // TODO: Implementar a chamada PUT/PATCH para editar a receita no servidor

      setShowEdit(false);
      Alert.alert("Sucesso", "Receita editada com sucesso! (Localmente)");
    } catch (e) {
      console.error("Erro ao editar receita:", e);
      Alert.alert("Erro", "Falha ao editar receita.");
      await reloadAccountData();
    } finally {
      setSaving(false);
    }
  }

  async function confirmarEditarDespesa() {
    if (!current || !conta) return;
    try {
      setSaving(true);
      const valorAntes = current.valor;
      const valor = toNumberSafe(valorDesp);
      const delta = valorAntes - valor;
      const novoSaldo = Number((conta.saldo + delta).toFixed(2));

      setItens((prev) =>
        prev.map((l) =>
          l.id === current.id
            ? { ...l, valor, categoria: categoriaDesp || undefined }
            : l
        )
      );
      setConta((prev) => (prev ? { ...prev, saldo: novoSaldo } : prev));

      // TODO: Implementar a chamada PUT/PATCH para editar a despesa no servidor

      setShowEditDesp(false);
      Alert.alert("Sucesso", "Despesa editada com sucesso! (Localmente)");
    } catch (e) {
      console.error("Erro ao editar despesa:", e);
      Alert.alert("Erro", "Falha ao editar despesa.");
      await reloadAccountData();
    } finally {
      setSaving(false);
    }
  }

  // FUNÇÃO CONFIRMAR EXCLUIR 
  async function confirmarExcluir() {
    if (!current || !conta) return;

    try {
      setDeleting(true);

      const headers = await getAuthHeaders();
      const contaId = conta.id;
      const lancamentoId = current.id;
      
      const isInvestimento = current.categoria === "Investimento";

      // Determina o tipo de item para construir a URL e a mensagem
      let tipoItem: 'receita' | 'despesa' | 'investimento';
      if (isInvestimento) {
          tipoItem = 'investimento';
      } else {
          tipoItem = current.tipo;
      }
      
      const tipoSingular = tipoItem === 'investimento' ? 'investimento' : tipoItem === 'despesa' ? 'despesa' : 'receita';
      const tipoPlural = tipoItem === 'investimento' ? 'investimentos' : tipoItem === 'despesa' ? 'despesas' : 'receitas';


      // Rotas 
      const deleteUrls = [
          // Rotas de Investimento 
          isInvestimento ? `/api/investimentos/${lancamentoId}` : '',
          isInvestimento ? `/investimentos/${lancamentoId}` : '',
          isInvestimento ? `/api/investimento/${lancamentoId}` : '',
          isInvestimento ? `/investimento/${lancamentoId}` : '',

          // Rotas Aninhadas (Padrão para despesa/receita)
          `/api/contas/${contaId}/${tipoPlural}/${lancamentoId}`,
          `/contas/${contaId}/${tipoPlural}/${lancamentoId}`,
          
          // Rotas Singulares
          `/api/${tipoSingular}/${lancamentoId}`,
          `/${tipoSingular}/${lancamentoId}`,

          // Rotas Genéricas de Transação (último recurso)
          `/api/transacao/${lancamentoId}`,
          `/transacao/${lancamentoId}`,
          `/api/transacoes/${lancamentoId}`,
          `/transacoes/${lancamentoId}`,
      ].filter(url => url !== ''); // Filtra strings vazias

      try {
        await deleteFirstOk(deleteUrls, headers);
        Alert.alert(
          "Sucesso",
          `${tipoSingular.charAt(0).toUpperCase() + tipoSingular.slice(1)} excluído com sucesso do servidor!`
        );
      } catch (e) {
        // Trata o erro 404/AxiosError e exibe o aviso
        console.error("ERROR Erro ao excluir no servidor. Excluindo localmente:", e);
        Alert.alert(
          "Aviso",
          "Falha ao excluir no servidor. O lançamento será removido localmente. Recarregue para sincronizar."
        );
      }

      // LÓGICA DE REVERSÃO DE SALDO
      // Despesa/Investimento (saída de capital) => Adiciona de volta ao saldo (+current.valor)
      // Receita (entrada de capital) => Subtrai do saldo (-current.valor)
      const isAumentoSaldo = current.tipo === "despesa" || isInvestimento;
      const valorRevertido = isAumentoSaldo ? current.valor : -current.valor;
      const novoSaldo = Number((conta.saldo + valorRevertido).toFixed(2));

      // Atualiza o estado local
      setItens((prev) => prev.filter((l) => l.id !== current.id));
      setConta((prev) => (prev ? { ...prev, saldo: novoSaldo } : prev));
      
    } catch (e) {
      console.log("Erro inesperado ao tentar excluir:", e);
      Alert.alert("Erro", "Erro inesperado ao excluir. Recarregando dados.");
      await reloadAccountData();
    } finally {
      setShowDelete(false);
      setDeleting(false);
    }
  }


  async function confirmarTransferencia() {
    if (!origem || !destino || !valorTransf) return;
    try {
      setSaving(true);
      const v = toNumberSafe(valorTransf);
      
      // TODO: Implementar a chamada POST para /transferencias com 'origem' e 'destino'
      
      setShowTransfer(false);
      Alert.alert("Sucesso", "Transferência salva (Localmente)");
      await reloadAccountData();
    } finally {
      setSaving(false);
    }
  }

  // ========================
  // ADICIONAR RECEITA
  // ========================
  async function adicionarReceita() {
    if (!conta) return;

    try {
      setSaving(true);

      const valorNum = toNumberSafe(valorEdit);
      if (!Number.isFinite(valorNum) || valorNum <= 0) {
        Alert.alert(
          "Atenção",
          "Por favor, insira um valor válido maior que zero (ex: 120,50)"
        );
        setSaving(false);
        return;
      }

      if (!categoriaEdit) {
        Alert.alert("Atenção", "Por favor, selecione uma categoria");
        setSaving(false);
        return;
      }

      const headers = await getAuthHeaders();
      const userId = headers["x-user-id"] || "";
      const hasToken = !!headers.Authorization;

      if (!userId && !hasToken) {
        Alert.alert(
          "Erro de Autenticação",
          "Não foi possível identificar o usuário. Verifique se o login foi efetuado corretamente no aplicativo."
        );
        setSaving(false);
        return;
      }

      const nowIso = new Date().toISOString();
      const titulo = categoriaEdit || "Receita";

      const catObj = [...categoriasReceita, ...categoriasDespesa].find(
        (c) => c.nome === categoriaEdit
      );

      const tempId = `temp_${Date.now()}_${Math.random()}`;
      const novoLancamento: Lancamento = {
        id: tempId,
        tipo: "receita",
        titulo,
        valor: valorNum,
        data: nowIso,
        categoria: categoriaEdit,
      };

      // Atualização otimista local
      setItens((prev) => [novoLancamento, ...prev]);

      const novoSaldoLocal = Number((conta.saldo + valorNum).toFixed(2));
      setConta((prev) => (prev ? { ...prev, saldo: novoSaldoLocal } : prev));

      const body: any = {
        _idContaBancaria: conta.id,
        _idCategoria: catObj?.id,
        titulo,
        categoriaNome: categoriaEdit,
        data: nowIso,
        valorReceita: valorNum,
        dataReceita: nowIso,
        tipo: "RECEITA",
        valor: valorNum,
      };

      if (userId) body._idUsuario = userId;

      const resp = await postFirstOk(
        [
          "/receita",
          "/api/receita",
          "/api/receitas",
          "/receitas",
          "/api/transacao",
          "/transacao",
        ],
        body,
        headers
      );

      const saldoBack = extractSaldoFromResponse(resp);
      const newId = extractCreatedId(resp);

      if (saldoBack != null) {
        setConta((prev) =>
          prev ? { ...prev, saldo: Number(saldoBack.toFixed(2)) } : prev
        );
      }

      if (newId) {
        setItens((prev) =>
          prev.map((l) => (l.id === tempId ? { ...l, id: String(newId) } : l))
        );
      }

      Alert.alert("Sucesso", "Receita adicionada com sucesso!");
    } catch (e: any) {
      console.error("ERROR Erro ao salvar receita:", e);
      const msg =
        e?.response?.data?.message ||
        e?.message ||
        "Erro de conexão/servidor. O lançamento pode não ter sido salvo.";
      Alert.alert("Erro", msg);
      await reloadAccountData();
    } finally {
      setShowAddReceita(false);
      setShowAddMenu(false);
      setShowContaMenu(false);
      setShowCategoriaReceitaMenu(false);
      setValorEdit("");
      setCategoriaEdit("");
      setSaving(false);
    }
  }

  // ========================
  // ADICIONAR DESPESA
  // ========================
  async function adicionarDespesa() {
    if (!conta) return;

    try {
      setSaving(true);

      const valorNum = toNumberSafe(valorDesp);
      if (!Number.isFinite(valorNum) || valorNum <= 0) {
        Alert.alert(
          "Atenção",
          "Por favor, insira um valor válido maior que zero (ex: 120,50)"
        );
        setSaving(false);
        return;
      }

      if (!categoriaDesp) {
        Alert.alert("Atenção", "Por favor, selecione uma categoria");
        setSaving(false);
        return;
      }

      const headers = await getAuthHeaders();
      const userId = headers["x-user-id"] || "";
      const hasToken = !!headers.Authorization;

      if (!userId && !hasToken) {
        Alert.alert(
          "Erro de Autenticação",
          "Não foi possível identificar o usuário. Verifique se o login foi efetuado corretamente no aplicativo."
        );
        setSaving(false);
        return;
      }

      const nowIso = new Date().toISOString();
      const titulo = categoriaDesp || "Despesa";

      const catObj = [...categoriasReceita, ...categoriasDespesa].find(
        (c) => c.nome === categoriaDesp
      );

      const tempId = `temp_${Date.now()}_${Math.random()}`;
      const novoLancamento: Lancamento = {
        id: tempId,
        tipo: "despesa",
        titulo,
        valor: valorNum,
        data: nowIso,
        categoria: categoriaDesp,
      };

      // Atualização otimista local
      setItens((prev) => [novoLancamento, ...prev]);

      const novoSaldoLocal = Number((conta.saldo - valorNum).toFixed(2));
      setConta((prev) => (prev ? { ...prev, saldo: novoSaldoLocal } : prev));

      const body: any = {
        _idContaBancaria: conta.id,
        _idCategoria: catObj?.id,
        titulo,
        categoriaNome: categoriaDesp,
        data: nowIso,
        valorDespesa: valorNum,
        dataDespesa: nowIso,
        tipo: "DESPESA",
        valor: valorNum,
      };

      if (userId) body._idUsuario = userId;

      const resp = await postFirstOk(
        [
          "/api/despesa",
          "/api/despesas",
          "/despesa",
          "/despesas",
          "/api/transacao",
          "/transacao",
        ],
        body,
        headers
      );

      const saldoBack = extractSaldoFromResponse(resp);
      const newId = extractCreatedId(resp);

      if (saldoBack != null) {
        setConta((prev) =>
          prev ? { ...prev, saldo: Number(saldoBack.toFixed(2)) } : prev
        );
      }

      if (newId) {
        setItens((prev) =>
          prev.map((l) => (l.id === tempId ? { ...l, id: String(newId) } : l))
        );
      }

      Alert.alert("Sucesso", "Despesa adicionada com sucesso!");
    } catch (e: any) {
      console.error("ERROR Erro ao salvar despesa:", e);
      const msg =
        e?.response?.data?.message ||
        e?.message ||
        "Erro de conexão/servidor. O lançamento pode não ter sido salvo.";
      Alert.alert("Erro", msg);
      await reloadAccountData();
    } finally {
      setShowAddDespesa(false);
      setShowAddMenu(false);
      setShowContaMenu(false);
      setShowCategoriaDespesaMenu(false);
      setValorDesp("");
      setCategoriaDesp("");
      setSaving(false);
    }
  }

  // ========================
  // ADICIONAR INVESTIMENTO
  // ========================
  async function adicionarInvestimento() {
    if (!conta || !invObjetivo || !invTipo || !invVenc || !invValor) {
      Alert.alert("Atenção", "Preencha todos os campos obrigatórios (Exceto Rendimento Opcional).");
      return;
    }

    try {
      setSaving(true);
      const headers = await getAuthHeaders();
      const userId = headers["x-user-id"] || "";
      
      const valorNum = toNumberSafe(invValor);
      const rendimentoNum = toNumberSafe(invRend); // Lê o valor digitado
      
      if (!Number.isFinite(valorNum) || valorNum <= 0) {
        Alert.alert("Atenção", "O valor do investimento deve ser maior que zero.");
        setSaving(false);
        return;
      }
      
      // Validação do formato MM/AAAA para o vencimento
      if (!/^\d{2}\/\d{4}$/.test(invVenc)) {
        Alert.alert("Atenção", "O formato da data de vencimento deve ser MM/AAAA (Ex: 10/2028).");
        setSaving(false);
        return;
      }
      const [mesVencStr, anoVencStr] = invVenc.split("/");
      const mesVenc = Number(mesVencStr);
      const anoVenc = Number(anoVencStr);

      if (mesVenc < 1 || mesVenc > 12 || anoVenc < 2000) {
        Alert.alert("Atenção", "Mês ou Ano de vencimento inválido.");
        setSaving(false);
        return;
      }

      // Constrói a data para ISO, usando o último dia do mês (dia 0 do próximo mês)
      const dataVencimento = new Date(anoVenc, mesVenc, 0); 
      const dataVencimentoIso = dataVencimento.toISOString();
      
      const nowIso = new Date().toISOString();

      
      const body: any = {
        // IDs
        _idUsuario: userId, 
        _idContaBancaria: conta.id, 
        contaNome: conta.banco, // Usamos o nome da conta atual
        
        // Dados do Investimento
        _tipoInvestimento: invObjetivo, // O objetivo digitado
        _valor: valorNum,
        _dataVencimento: dataVencimentoIso,
        _rendimento: rendimentoNum, // Rendimento digitado pelo usuário (DINÂMICO)
        rendimento: rendimentoNum, // Adicionado campo 'rendimento' para APIs mais genéricas
        
        // Campos Adicionais
        _status: "Ativo",
        _tipoOperacao: "Aplicacao", 
        _dataInicio: nowIso,
        tipo: invTipo, // O tipo selecionado (CDB, LCA, etc.)
        valorInvestimento: valorNum,
        
        // Dados para API de Lançamento/Transação (opcional, mas bom ter)
        tipoLancamento: "DESPESA", 
        titulo: `Aplicação: ${invTipo} - ${invObjetivo}`,
        valor: valorNum,
        data: nowIso,
        categoriaNome: "Investimento",
      };

      // Tenta postar nos endpoints 
      const resp = await postFirstOk(
        [
          "/api/investimentos",
          "/investimentos",
          "/api/investimento",
          "/investimento",
          "/api/transacao/investimento",
        ],
        body,
        headers
      );

      const newId = extractCreatedId(resp);
      
      // Atualiza o saldo local (simulando a saída do dinheiro da conta)
      const novoSaldoLocal = Number((conta.saldo - valorNum).toFixed(2));
      setConta((prev) => (prev ? { ...prev, saldo: novoSaldoLocal } : prev));
      
      // Adiciona um lançamento para o investimento na lista, incluindo o rendimento
      const tempId = newId ? String(newId) : `temp_inv_${Date.now()}_${Math.random()}`;
      const novoLancamento: Lancamento = {
        id: tempId,
        tipo: "despesa", // Investimento é uma saída de dinheiro da conta
        titulo: `Aplicação: ${invTipo} - ${invObjetivo}`,
        valor: valorNum,
        data: nowIso,
        categoria: "Investimento",
        rendimento: rendimentoNum, // Armazena o rendimento DINÂMICO
      };
      setItens((prev) => [novoLancamento, ...prev]);


      Alert.alert("Sucesso", `Investimento de ${brl(valorNum)} adicionado!`);

    } catch (e: any) {
      console.error("ERROR Erro ao salvar investimento:", e);
      const msg =
        e?.response?.data?.message ||
        e?.message ||
        "Erro de conexão/servidor. O lançamento pode não ter sido salvo.";
      Alert.alert("Erro", msg);
      await reloadAccountData();
    } finally {
      setShowAddInvest(false);
      setShowAddMenu(false);
      
      // Limpa os campos do modal
      setInvConta(conta.banco); 
      setInvObjetivo("");
      setInvTipo(tiposInv[0]); 
      setInvVenc("");
      setInvValor("");
      setInvRend("");
      
      setSaving(false);
    }
  }

  if (loading || !conta) {
    return (
      <SafeAreaView style={s.safe}>
        <StatusBar barStyle="dark-content" backgroundColor="#fff" />
        <View style={s.center}>
          <ActivityIndicator color={C.text} size="large" />
          <Text style={{ marginTop: 10, color: C.text }}>
            Carregando dados da conta...
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={s.safe}>
      <StatusBar barStyle="dark-content" backgroundColor="#fff" />
      <View style={s.container}>
        {/* HEADER */}
        <View style={s.headerRow}>
          <View style={[s.avatar, { backgroundColor: C[conta.cor] }]} />
          <Text style={s.title}>{conta.banco}</Text>

          <View style={s.saldoCard}>
            <Text style={s.saldoLabel}>
              <Ionicons name="cash-outline" size={14} color={C.text} /> Saldo
            </Text>
            <Text style={s.saldoValor}>{brl(conta.saldo)}</Text>
          </View>
        </View>

        {/* INFO CARD */}
        <View style={s.infoCard}>
          <View style={s.infoCol}>
            <Text style={s.infoLabel}>
              <Ionicons name="card-outline" size={14} color={C.text} /> Banco:
            </Text>
            <Text style={s.infoValue}>{conta.banco}</Text>

            <Text style={[s.infoLabel, { marginTop: 10 }]}>
              <Ionicons name="layers-outline" size={14} color={C.text} /> Tipo
              da Conta:
            </Text>
            <Text style={s.infoValue}>{conta.tipo}</Text>
          </View>

          <View style={s.infoCol}>
            <Text style={s.infoLabel}>
              <Ionicons
                name="checkmark-circle-outline"
                size={14}
                color={C.text}
              />{" "}
              Status:
            </Text>
            <Text style={s.infoValue}>{conta.status}</Text>

            <Text style={[s.infoLabel, { marginTop: 10 }]}>
              <Ionicons name="calendar-outline" size={14} color={C.text} /> Data
              de Cadastro:
            </Text>
            <Text style={s.infoValue}>{shortDate(conta.dataCadastro)}</Text>
          </View>
        </View>

        {/* LISTA DE TRANSAÇÕES (ITENS) */}
        <FlatList
          data={grupos}
          keyExtractor={(g) => g.dt}
          contentContainerStyle={{ paddingBottom: 120 }}
          renderItem={({ item: grupo }) => (
            <View style={s.group}>
              <Text style={s.groupDate}>{grupo.dt}</Text>
              {grupo.itens.map((l) => {
                const isReceita = l.tipo === "receita";
                const isInvestimento = l.categoria === "Investimento";
                const color = isReceita ? C.green : (isInvestimento ? C.navy : C.red);
                const iconName = getIconName(l.titulo);
                
                // Variável para exibir o rendimento dinâmico
                let rendimentoText = '';
                if (l.rendimento !== undefined && l.rendimento !== 0) {
                    // Formata o rendimento para exibição com 2 casas decimais
                    rendimentoText = `${l.rendimento.toFixed(2)}%`;
                }

                return (
                  <View
                    key={l.id}
                    style={[
                      s.itemCard,
                      isReceita ? s.itemCardReceita : s.itemCardDespesa,
                      isInvestimento && {borderColor: C.navy, backgroundColor: '#f0f4ff'}
                    ]}
                  >
                    <View style={s.itemLeft}>
                      <View
                        style={[
                          s.iconCircle,
                          {
                            backgroundColor: color,
                            width: 32,
                            height: 32,
                            borderRadius: 16,
                          },
                        ]}
                      >
                        <Ionicons name={iconName} size={18} color="#fff" />
                      </View>

                      <View
                        style={{ position: "absolute", left: 24, top: 12 }}
                      >
                        <Ionicons
                          name={isReceita ? "arrow-up" : "arrow-down"}
                          size={18}
                          color={color}
                        />
                      </View>

                      <View style={{ marginLeft: 16, flex: 1 }}>
                        <Text
                          style={[
                            s.itemTitle,
                            { color: color, fontSize: 15 },
                          ]}
                          numberOfLines={1}
                        >
                          {l.titulo}
                        </Text>
                        {isInvestimento && rendimentoText.length > 0 && (
                            // Exibe o rendimento dinâmico
                            <Text style={{color: C.sub, fontSize: 12, marginTop: 2}}>
                                Rendimento: {rendimentoText}
                            </Text>
                        )}
                      </View>
                    </View>

                    <View style={s.itemRight}>
                      <Text
                        style={[
                          s.itemValue,
                          { color: color, fontSize: 15, fontWeight: "700" },
                        ]}
                      >
                        {brl(l.valor)}
                      </Text>

                      <View style={s.dataButtonsContainer}>
                        <Text style={s.dataText}>{shortDate(l.data)}</Text>
                        <View style={s.buttonsRow}>
                          <TouchableOpacity
                            style={s.iconBtn}
                            onPress={() => abrirEditarItem(l)}
                          >
                            <Ionicons
                              name="create-outline"
                              size={15}
                              color={C.text}
                            />
                          </TouchableOpacity>
                          <TouchableOpacity
                            style={s.iconBtn}
                            onPress={() => abrirExcluir(l)}
                          >
                            <Ionicons
                              name="trash-outline"
                              size={15}
                              color={C.text}
                            />
                          </TouchableOpacity>
                        </View>
                      </View>
                    </View>
                  </View>
                );
              })}
            </View>
          )}
        />

        {/* FAB "+" -> abre MENU */}
        <TouchableOpacity
          style={s.fab}
          onPress={() => {
            setContaEdit(conta.banco);
            setCategoriaEdit(receitaChipLabels[0] ?? "");
            setCategoriaDesp(despesaChipLabels[0] ?? "");
            setValorEdit("");
            setValorDesp("");
            
            // Inicializa campos de investimento
            setInvConta(conta.banco); // Trava na conta atual
            setInvObjetivo(""); 
            setInvTipo(tiposInv[0] ?? "");
            setInvVenc(""); // Deixa vazio para digitação
            setInvValor("");
            setInvRend(""); // Deixa vazio para digitação (DINÂMICO)
            
            setShowAddMenu(true);
          }}
        >
          <Ionicons name="add-outline" size={28} color="#fff" />
        </TouchableOpacity>

        {/* Editar Receita */}
        <Modal
          visible={showEdit}
          transparent
          animationType="fade"
          onRequestClose={() => setShowEdit(false)}
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : undefined}
            style={s.backdrop}
          >
            <View style={s.modalCard}>
              <View style={s.modalHeader}>
                <View style={[s.squareIcon, { backgroundColor: C.green }]}>
                  <Ionicons name="create-outline" size={18} color="#fff" />
                </View>
                <Text style={[s.modalTitle, { color: C.green }]}>
                  Editar Receita
                </Text>
              </View>

              <Text style={s.label}>Conta Bancária:</Text>
              <View style={s.selectWrap}>
                <TouchableOpacity
                  onPress={() => setContaEdit(conta.banco)}
                  style={[
                    s.tag,
                    contaEdit === conta.banco && { backgroundColor: C.text },
                  ]}
                >
                  <Text
                    style={[
                      s.tagText,
                      contaEdit === conta.banco && { color: "#fff" },
                    ]}
                  >
                    {conta.banco}
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={{ flexDirection: "row", gap: 12 }}>
                <View style={{ flex: 1 }}>
                  <Text style={s.label}>Valor:</Text>
                  <TextInput
                    style={s.input}
                    placeholder="0,00"
                    placeholderTextColor="#97A1AF"
                    keyboardType="decimal-pad"
                    value={valorEdit}
                    onChangeText={setValorEdit}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.label}>Categoria:</Text>
                  <TouchableOpacity
                    style={s.selectInput}
                    onPress={() =>
                      setShowCategoriaReceitaMenu((v) => !v)
                    }
                  >
                    <Text
                      style={
                        categoriaEdit ? s.selectText : s.selectPlaceholder
                      }
                    >
                      {categoriaEdit || "Selecione"}
                    </Text>
                    <Ionicons
                      name="chevron-down-outline"
                      size={18}
                      color="#97A1AF"
                    />
                  </TouchableOpacity>
                  {showCategoriaReceitaMenu && (
                    <View style={s.dropdown}>
                      {receitaChipLabels.map((nome) => (
                        <TouchableOpacity
                          key={nome}
                          style={s.dropdownItem}
                          onPress={() => {
                            setCategoriaEdit(nome);
                            setShowCategoriaReceitaMenu(false);
                          }}
                        >
                          <Text style={s.dropdownText}>{nome}</Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}
                </View>
              </View>

              <View style={{ flexDirection: "row", gap: 12, marginTop: 20 }}>
                <TouchableOpacity
                  style={[s.btn, s.btnGhost]}
                  onPress={() => setShowEdit(false)}
                  disabled={saving}
                >
                  <Text style={[s.btnText, { color: C.text }]}>
                    Cancelar
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[s.btn, { backgroundColor: C.green }]}
                  onPress={confirmarEditarReceita}
                  disabled={saving}
                >
                  {saving ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={s.btnText}>Editar</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </KeyboardAvoidingView>
        </Modal>

        {/* Editar Despesa */}
        <Modal
          visible={showEditDesp}
          transparent
          animationType="fade"
          onRequestClose={() => setShowEditDesp(false)}
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : undefined}
            style={s.backdrop}
          >
            <View style={s.modalCard}>
              <View style={s.modalHeader}>
                <View style={[s.squareIcon, { backgroundColor: C.red }]}>
                  <Ionicons name="create-outline" size={18} color="#fff" />
                </View>
                <Text style={[s.modalTitle, { color: C.red }]}>
                  Editar Despesa
                </Text>
              </View>

              <Text style={s.label}>Conta Bancária:</Text>
              <View style={s.selectWrap}>
                <TouchableOpacity
                  onPress={() => setContaEdit(conta.banco)}
                  style={[
                    s.tag,
                    contaEdit === conta.banco && { backgroundColor: C.text },
                  ]}
                >
                  <Text
                    style={[
                      s.tagText,
                      contaEdit === conta.banco && { color: "#fff" },
                    ]}
                  >
                    {conta.banco}
                  </Text>
                </TouchableOpacity>
              </View>

              <View style={{ flexDirection: "row", gap: 12 }}>
                <View style={{ flex: 1 }}>
                  <Text style={s.label}>Valor:</Text>
                  <TextInput
                    style={s.input}
                    placeholder="0,00"
                    placeholderTextColor="#97A1AF"
                    keyboardType="decimal-pad"
                    value={valorDesp}
                    onChangeText={setValorDesp}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={s.label}>Categoria:</Text>
                  <TouchableOpacity
                    style={s.selectInput}
                    onPress={() =>
                      setShowCategoriaDespesaMenu((v) => !v)
                    }
                  >
                    <Text
                      style={
                        categoriaDesp ? s.selectText : s.selectPlaceholder
                      }
                    >
                      {categoriaDesp || "Selecione"}
                    </Text>
                    <Ionicons
                      name="chevron-down-outline"
                      size={18}
                      color="#97A1AF"
                    />
                  </TouchableOpacity>
                  {showCategoriaDespesaMenu && (
                    <View style={s.dropdown}>
                      {despesaChipLabels.map((nome) => (
                        <TouchableOpacity
                          key={nome}
                          style={s.dropdownItem}
                          onPress={() => {
                            setCategoriaDesp(nome);
                            setShowCategoriaDespesaMenu(false);
                          }}
                        >
                          <Text style={s.dropdownText}>{nome}</Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}
                </View>
              </View>

              <View style={{ flexDirection: "row", gap: 12, marginTop: 20 }}>
                <TouchableOpacity
                  style={[s.btn, s.btnGhost]}
                  onPress={() => setShowEditDesp(false)}
                  disabled={saving}
                >
                  <Text style={[s.btnText, { color: C.text }]}>
                    Cancelar
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[s.btn, { backgroundColor: C.red }]}
                  onPress={confirmarEditarDespesa}
                  disabled={saving}
                >
                  {saving ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={s.btnText}>Editar</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </KeyboardAvoidingView>
        </Modal>

        {/* Add Transferência */}
        <Modal
          visible={showAddTransfer}
          transparent
          animationType="fade"
          onRequestClose={() => setShowAddTransfer(false)}
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : undefined}
            style={s.backdrop}
          >
            <View style={s.modalCard}>
              <View style={s.modalHeader}>
                <View style={[s.squareIcon, { backgroundColor: C.navy }]}>
                  <Ionicons name="repeat-outline" size={18} color="#fff" />
                </View>
                <Text style={[s.modalTitle, { color: C.navy }]}>
                  Adicionar Transferência
                </Text>
              </View>

              <Text style={s.label}>Conta Bancária (Origem):</Text>
              <View style={s.selectWrap}>
                {contasDisponiveis.map((b) => (
                  <TouchableOpacity
                    key={b}
                    onPress={() => setOrigem(b)}
                    style={[
                      s.tag,
                      origem === b && { backgroundColor: C.navy },
                    ]}
                  >
                    <Text
                      style={[
                        s.tagText,
                        origem === b && { color: "#fff" },
                      ]}
                    >
                      {b}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={s.label}>Conta Bancária (Destino):</Text>
              <View style={s.selectWrap}>
                {contasDisponiveis.map((b) => (
                  <TouchableOpacity
                    key={b}
                    onPress={() => setDestino(b)}
                    style={[
                      s.tag,
                      destino === b && { backgroundColor: C.navy },
                    ]}
                  >
                    <Text
                      style={[
                        s.tagText,
                        destino === b && { color: "#fff" },
                      ]}
                    >
                      {b}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={s.label}>Valor:</Text>
              <TextInput
                style={s.input}
                placeholder="0,00"
                placeholderTextColor="#97A1AF"
                keyboardType="decimal-pad"
                value={valorTransf}
                onChangeText={setValorTransf}
              />

              <View style={{ flexDirection: "row", gap: 12, marginTop: 10 }}>
                <TouchableOpacity
                  style={[s.btn, s.btnGhost]}
                  onPress={() => setShowAddTransfer(false)}
                  disabled={saving}
                >
                  <Text style={[s.btnText, { color: C.text }]}>
                    Cancelar
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[s.btn, { backgroundColor: C.navy }]}
                  onPress={confirmarTransferencia}
                  disabled={saving}
                >
                  {saving ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={s.btnText}>Adicionar</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </KeyboardAvoidingView>
        </Modal>

        {/* DELETE - MODAL */}
        <Modal
          visible={showDelete}
          transparent
          animationType="fade"
          onRequestClose={() => setShowDelete(false)}
        >
          <View style={s.backdrop}>
            <View style={s.modalCard}>
              <View style={s.modalHeader}>
                <View
                  style={[
                    s.dot,
                    { backgroundColor: C.navy, width: 36, height: 36 },
                  ]}
                />
                <Text style={[s.modalTitle, { color: C.text }]}>
                  {conta.banco}
                </Text>
                <View style={{ marginLeft: "auto" }}>
                  <Ionicons name="trash-outline" size={18} color={C.text} />
                </View>
              </View>

              <Text style={{ color: C.text, marginBottom: 16 }}>
                Tem certeza que deseja deletar o{" "}
                {current?.categoria === 'Investimento' ? 'investimento' : current?.tipo === "despesa" ? "despesa" : "receita"}?
              </Text>

              <View style={{ flexDirection: "row", gap: 12 }}>
                <TouchableOpacity
                  style={[s.btn, s.btnGhost]}
                  onPress={() => setShowDelete(false)}
                  disabled={deleting}
                >
                  <Text style={[s.btnText, { color: C.text }]}>
                    Cancelar
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[s.btn, { backgroundColor: C.red }]}
                  onPress={confirmarExcluir}
                  disabled={deleting}
                >
                  {deleting ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={s.btnText}>Deletar</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        {/* MENU DO "+" */}
        <Modal
          visible={showAddMenu}
          transparent
          animationType="fade"
          onRequestClose={() => setShowAddMenu(false)}
        >
          <TouchableOpacity
            style={s.backdrop}
            activeOpacity={1}
            onPress={() => setShowAddMenu(false)}
          >
            <View
              style={[s.modalCard, { paddingVertical: 10 }]}
              onStartShouldSetResponder={() => true}
            >
              {/* Receita */}
              <TouchableOpacity
                style={s.menuItem}
                onPress={() => {
                  setContaEdit(conta.banco);
                  setCategoriaEdit(receitaChipLabels[0] ?? "");
                  setValorEdit("");
                  setShowAddMenu(false);
                  setShowContaMenu(false);
                  setShowCategoriaReceitaMenu(false);
                  setShowAddReceita(true);
                }}
              >
                <View style={[s.squareIcon, { backgroundColor: C.green }]}>
                  <Ionicons name="add-outline" size={18} color="#fff" />
                </View>
                <Text style={[s.menuText, { color: C.green }]}>
                  Adicionar Receita
                </Text>
              </TouchableOpacity>

              {/* Despesa */}
              <TouchableOpacity
                style={s.menuItem}
                onPress={() => {
                  setContaEdit(conta.banco);
                  setCategoriaDesp(despesaChipLabels[0] ?? "");
                  setValorDesp("");
                  setShowAddMenu(false);
                  setShowContaMenu(false);
                  setShowCategoriaDespesaMenu(false);
                  setShowAddDespesa(true);
                }}
              >
                <View style={[s.squareIcon, { backgroundColor: C.red }]}>
                  <Ionicons name="add-outline" size={18} color="#fff" />
                </View>
                <Text style={[s.menuText, { color: C.red }]}>
                  Adicionar Despesa
                </Text>
              </TouchableOpacity>

              {/* Transferência */}
              <TouchableOpacity
                style={s.menuItem}
                onPress={() => {
                  setOrigem(conta.banco);
                  setDestino(
                    contasDisponiveis.find((c) => c !== conta.banco) ??
                      conta.banco
                  );
                  setValorTransf("");
                  setShowAddMenu(false);
                  setShowAddTransfer(true);
                }}
              >
                <View style={[s.squareIcon, { backgroundColor: C.navy }]}>
                  <Ionicons name="repeat-outline" size={18} color="#fff" />
                </View>
                <Text style={[s.menuText, { color: C.navy }]}>
                  Adicionar Transferência
                </Text>
              </TouchableOpacity>

              {/* Investimento */}
              <TouchableOpacity
                style={s.menuItem}
                onPress={() => {
                  setInvConta(conta.banco); // Garante que a conta atual é preenchida
                  setInvObjetivo("");
                  setInvTipo(tiposInv[0] ?? ""); // Garante que o estado inicial é preenchido
                  setInvVenc(""); 
                  setInvValor("");
                  setInvRend("");
                  setShowAddMenu(false);
                  setShowAddInvest(true);
                }}
              >
                <View style={[s.squareIcon, { backgroundColor: C.navy }]}>
                  <Ionicons name="stats-chart-outline" size={18} color="#fff" />
                </View>
                <Text style={[s.menuText, { color: C.navy }]}>
                  Adicionar Investimento
                </Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </Modal>

        {/* Add Receita */}
        <Modal
          visible={showAddReceita}
          transparent
          animationType="fade"
          onRequestClose={() => {
            setShowAddReceita(false);
            setShowContaMenu(false);
            setShowCategoriaReceitaMenu(false);
          }}
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : undefined}
            style={s.backdrop}
          >
            <View style={s.modalCard}>
              <View style={s.modalHeader}>
                <View style={[s.squareIcon, { backgroundColor: C.green }]}>
                  <Ionicons name="add-outline" size={18} color="#fff" />
                </View>
                <Text style={[s.modalTitle, { color: C.green }]}>
                  Adicionar Receita
                </Text>
              </View>

              <Text style={s.label}>Conta Bancária:</Text>
              <TouchableOpacity
                style={s.selectInput}
                disabled={true} // Desabilitado para garantir que seja a conta atual
              >
                <Text style={s.selectText}>{conta.banco}</Text>
                <Ionicons
                  name="lock-closed-outline"
                  size={18}
                  color="#97A1AF"
                />
              </TouchableOpacity>

              <Text style={s.label}>Categoria:</Text>
              <TouchableOpacity
                style={s.selectInput}
                onPress={() =>
                  setShowCategoriaReceitaMenu((v) => !v)
                }
              >
                <Text
                  style={
                    categoriaEdit ? s.selectText : s.selectPlaceholder
                  }
                >
                  {categoriaEdit || "Selecione"}
                </Text>
                <Ionicons
                  name="chevron-down-outline"
                  size={18}
                  color="#97A1AF"
                />
              </TouchableOpacity>
              {showCategoriaReceitaMenu && (
                <View style={s.dropdown}>
                  {receitaChipLabels.map((nome) => (
                    <TouchableOpacity
                      key={nome}
                      style={s.dropdownItem}
                      onPress={() => {
                        setCategoriaEdit(nome);
                        setShowCategoriaReceitaMenu(false);
                      }}
                    >
                      <Text style={s.dropdownText}>{nome}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              <Text style={s.label}>Valor:</Text>
              <TextInput
                style={s.input}
                placeholder="0,00"
                placeholderTextColor="#97A1AF"
                keyboardType="decimal-pad"
                value={valorEdit}
                onChangeText={setValorEdit}
              />

              <View style={{ flexDirection: "row", gap: 12, marginTop: 10 }}>
                <TouchableOpacity
                  style={[s.btn, s.btnGhost]}
                  onPress={() => {
                    setShowAddReceita(false);
                    setShowContaMenu(false);
                    setShowCategoriaReceitaMenu(false);
                  }}
                  disabled={saving}
                >
                  <Text style={[s.btnText, { color: C.text }]}>
                    Cancelar
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[s.btn, { backgroundColor: C.green }]}
                  onPress={adicionarReceita}
                  disabled={saving}
                >
                  {saving ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={s.btnText}>Adicionar</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </KeyboardAvoidingView>
        </Modal>

        {/* Add Despesa */}
        <Modal
          visible={showAddDespesa}
          transparent
          animationType="fade"
          onRequestClose={() => {
            setShowAddDespesa(false);
            setShowContaMenu(false);
            setShowCategoriaDespesaMenu(false);
          }}
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : undefined}
            style={s.backdrop}
          >
            <View style={s.modalCard}>
              <View style={s.modalHeader}>
                <View style={[s.squareIcon, { backgroundColor: C.red }]}>
                  <Ionicons name="add-outline" size={18} color="#fff" />
                </View>
                <Text style={[s.modalTitle, { color: C.red }]}>
                  Adicionar Despesa
                </Text>
              </View>

              <Text style={s.label}>Conta Bancária:</Text>
              <TouchableOpacity
                style={s.selectInput}
                disabled={true}
              >
                <Text style={s.selectText}>{conta.banco}</Text>
                <Ionicons
                  name="lock-closed-outline"
                  size={18}
                  color="#97A1AF"
                />
              </TouchableOpacity>

              <Text style={s.label}>Categoria:</Text>
              <TouchableOpacity
                style={s.selectInput}
                onPress={() =>
                  setShowCategoriaDespesaMenu((v) => !v)
                }
              >
                <Text
                  style={
                    categoriaDesp ? s.selectText : s.selectPlaceholder
                  }
                >
                  {categoriaDesp || "Selecione"}
                </Text>
                <Ionicons
                  name="chevron-down-outline"
                  size={18}
                  color="#97A1AF"
                />
              </TouchableOpacity>
              {showCategoriaDespesaMenu && (
                <View style={s.dropdown}>
                  {despesaChipLabels.map((nome) => (
                    <TouchableOpacity
                      key={nome}
                      style={s.dropdownItem}
                      onPress={() => {
                        setCategoriaDesp(nome);
                        setShowCategoriaDespesaMenu(false);
                      }}
                    >
                      <Text style={s.dropdownText}>{nome}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              <Text style={s.label}>Valor:</Text>
              <TextInput
                style={s.input}
                placeholder="0,00"
                placeholderTextColor="#97A1AF"
                keyboardType="decimal-pad"
                value={valorDesp}
                onChangeText={setValorDesp}
              />

              <View style={{ flexDirection: "row", gap: 12, marginTop: 10 }}>
                <TouchableOpacity
                  style={[s.btn, s.btnGhost]}
                  onPress={() => {
                    setShowAddDespesa(false);
                    setShowContaMenu(false);
                    setShowCategoriaDespesaMenu(false);
                  }}
                  disabled={saving}
                >
                  <Text style={[s.btnText, { color: C.text }]}>
                    Cancelar
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[s.btn, { backgroundColor: C.red }]}
                  onPress={adicionarDespesa}
                  disabled={saving}
                >
                  {saving ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={s.btnText}>Adicionar</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </KeyboardAvoidingView>
        </Modal>

        {/* Add Transferência */}
        <Modal
          visible={showAddTransfer}
          transparent
          animationType="fade"
          onRequestClose={() => setShowAddTransfer(false)}
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : undefined}
            style={s.backdrop}
          >
            <View style={s.modalCard}>
              <View style={s.modalHeader}>
                <View style={[s.squareIcon, { backgroundColor: C.navy }]}>
                  <Ionicons name="repeat-outline" size={18} color="#fff" />
                </View>
                <Text style={[s.modalTitle, { color: C.navy }]}>
                  Adicionar Transferência
                </Text>
              </View>

              <Text style={s.label}>Conta Bancária (Origem):</Text>
              <View style={s.selectWrap}>
                {contasDisponiveis.map((b) => (
                  <TouchableOpacity
                    key={b}
                    onPress={() => setOrigem(b)}
                    style={[
                      s.tag,
                      origem === b && { backgroundColor: C.navy },
                    ]}
                  >
                    <Text
                      style={[
                        s.tagText,
                        origem === b && { color: "#fff" },
                      ]}
                    >
                      {b}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={s.label}>Conta Bancária (Destino):</Text>
              <View style={s.selectWrap}>
                {contasDisponiveis.map((b) => (
                  <TouchableOpacity
                    key={b}
                    onPress={() => setDestino(b)}
                    style={[
                      s.tag,
                      destino === b && { backgroundColor: C.navy },
                    ]}
                  >
                    <Text
                      style={[
                        s.tagText,
                        destino === b && { color: "#fff" },
                      ]}
                    >
                      {b}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={s.label}>Valor:</Text>
              <TextInput
                style={s.input}
                placeholder="0,00"
                placeholderTextColor="#97A1AF"
                keyboardType="decimal-pad"
                value={valorTransf}
                onChangeText={setValorTransf}
              />

              <View style={{ flexDirection: "row", gap: 12, marginTop: 10 }}>
                <TouchableOpacity
                  style={[s.btn, s.btnGhost]}
                  onPress={() => setShowAddTransfer(false)}
                  disabled={saving}
                >
                  <Text style={[s.btnText, { color: C.text }]}>
                    Cancelar
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[s.btn, { backgroundColor: C.navy }]}
                  onPress={confirmarTransferencia}
                  disabled={saving}
                >
                  {saving ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={s.btnText}>Adicionar</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </KeyboardAvoidingView>
        </Modal>

        {/* DELETE - MODAL */}
        <Modal
          visible={showDelete}
          transparent
          animationType="fade"
          onRequestClose={() => setShowDelete(false)}
        >
          <View style={s.backdrop}>
            <View style={s.modalCard}>
              <View style={s.modalHeader}>
                <View
                  style={[
                    s.dot,
                    { backgroundColor: C.navy, width: 36, height: 36 },
                  ]}
                />
                <Text style={[s.modalTitle, { color: C.text }]}>
                  {conta.banco}
                </Text>
                <View style={{ marginLeft: "auto" }}>
                  <Ionicons name="trash-outline" size={18} color={C.text} />
                </View>
              </View>

              <Text style={{ color: C.text, marginBottom: 16 }}>
                Tem certeza que deseja deletar o{" "}
                {current?.categoria === 'Investimento' ? 'investimento' : current?.tipo === "despesa" ? "despesa" : "receita"}?
              </Text>

              <View style={{ flexDirection: "row", gap: 12 }}>
                <TouchableOpacity
                  style={[s.btn, s.btnGhost]}
                  onPress={() => setShowDelete(false)}
                  disabled={deleting}
                >
                  <Text style={[s.btnText, { color: C.text }]}>
                    Cancelar
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[s.btn, { backgroundColor: C.red }]}
                  onPress={confirmarExcluir}
                  disabled={deleting}
                >
                  {deleting ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={s.btnText}>Deletar</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        {/* MENU DO "+" */}
        <Modal
          visible={showAddMenu}
          transparent
          animationType="fade"
          onRequestClose={() => setShowAddMenu(false)}
        >
          <TouchableOpacity
            style={s.backdrop}
            activeOpacity={1}
            onPress={() => setShowAddMenu(false)}
          >
            <View
              style={[s.modalCard, { paddingVertical: 10 }]}
              onStartShouldSetResponder={() => true}
            >
              {/* Receita */}
              <TouchableOpacity
                style={s.menuItem}
                onPress={() => {
                  setContaEdit(conta.banco);
                  setCategoriaEdit(receitaChipLabels[0] ?? "");
                  setValorEdit("");
                  setShowAddMenu(false);
                  setShowContaMenu(false);
                  setShowCategoriaReceitaMenu(false);
                  setShowAddReceita(true);
                }}
              >
                <View style={[s.squareIcon, { backgroundColor: C.green }]}>
                  <Ionicons name="add-outline" size={18} color="#fff" />
                </View>
                <Text style={[s.menuText, { color: C.green }]}>
                  Adicionar Receita
                </Text>
              </TouchableOpacity>

              {/* Despesa */}
              <TouchableOpacity
                style={s.menuItem}
                onPress={() => {
                  setContaEdit(conta.banco);
                  setCategoriaDesp(despesaChipLabels[0] ?? "");
                  setValorDesp("");
                  setShowAddMenu(false);
                  setShowContaMenu(false);
                  setShowCategoriaDespesaMenu(false);
                  setShowAddDespesa(true);
                }}
              >
                <View style={[s.squareIcon, { backgroundColor: C.red }]}>
                  <Ionicons name="add-outline" size={18} color="#fff" />
                </View>
                <Text style={[s.menuText, { color: C.red }]}>
                  Adicionar Despesa
                </Text>
              </TouchableOpacity>

              {/* Transferência */}
              <TouchableOpacity
                style={s.menuItem}
                onPress={() => {
                  setOrigem(conta.banco);
                  setDestino(
                    contasDisponiveis.find((c) => c !== conta.banco) ??
                      conta.banco
                  );
                  setValorTransf("");
                  setShowAddMenu(false);
                  setShowAddTransfer(true);
                }}
              >
                <View style={[s.squareIcon, { backgroundColor: C.navy }]}>
                  <Ionicons name="repeat-outline" size={18} color="#fff" />
                </View>
                <Text style={[s.menuText, { color: C.navy }]}>
                  Adicionar Transferência
                </Text>
              </TouchableOpacity>

              {/* Investimento */}
              <TouchableOpacity
                style={s.menuItem}
                onPress={() => {
                  setInvConta(conta.banco); // Garante que a conta atual é preenchida
                  setInvObjetivo("");
                  setInvTipo(tiposInv[0] ?? ""); // Garante que o estado inicial é preenchido
                  setInvVenc(""); 
                  setInvValor("");
                  setInvRend("");
                  setShowAddMenu(false);
                  setShowAddInvest(true);
                }}
              >
                <View style={[s.squareIcon, { backgroundColor: C.navy }]}>
                  <Ionicons name="stats-chart-outline" size={18} color="#fff" />
                </View>
                <Text style={[s.menuText, { color: C.navy }]}>
                  Adicionar Investimento
                </Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </Modal>

        {/* Add Receita */}
        <Modal
          visible={showAddReceita}
          transparent
          animationType="fade"
          onRequestClose={() => {
            setShowAddReceita(false);
            setShowContaMenu(false);
            setShowCategoriaReceitaMenu(false);
          }}
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : undefined}
            style={s.backdrop}
          >
            <View style={s.modalCard}>
              <View style={s.modalHeader}>
                <View style={[s.squareIcon, { backgroundColor: C.green }]}>
                  <Ionicons name="add-outline" size={18} color="#fff" />
                </View>
                <Text style={[s.modalTitle, { color: C.green }]}>
                  Adicionar Receita
                </Text>
              </View>

              <Text style={s.label}>Conta Bancária:</Text>
              <TouchableOpacity
                style={s.selectInput}
                disabled={true} // Desabilitado para garantir que seja a conta atual
              >
                <Text style={s.selectText}>{conta.banco}</Text>
                <Ionicons
                  name="lock-closed-outline"
                  size={18}
                  color="#97A1AF"
                />
              </TouchableOpacity>

              <Text style={s.label}>Categoria:</Text>
              <TouchableOpacity
                style={s.selectInput}
                onPress={() =>
                  setShowCategoriaReceitaMenu((v) => !v)
                }
              >
                <Text
                  style={
                    categoriaEdit ? s.selectText : s.selectPlaceholder
                  }
                >
                  {categoriaEdit || "Selecione"}
                </Text>
                <Ionicons
                  name="chevron-down-outline"
                  size={18}
                  color="#97A1AF"
                />
              </TouchableOpacity>
              {showCategoriaReceitaMenu && (
                <View style={s.dropdown}>
                  {receitaChipLabels.map((nome) => (
                    <TouchableOpacity
                      key={nome}
                      style={s.dropdownItem}
                      onPress={() => {
                        setCategoriaEdit(nome);
                        setShowCategoriaReceitaMenu(false);
                      }}
                    >
                      <Text style={s.dropdownText}>{nome}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              <Text style={s.label}>Valor:</Text>
              <TextInput
                style={s.input}
                placeholder="0,00"
                placeholderTextColor="#97A1AF"
                keyboardType="decimal-pad"
                value={valorEdit}
                onChangeText={setValorEdit}
              />

              <View style={{ flexDirection: "row", gap: 12, marginTop: 10 }}>
                <TouchableOpacity
                  style={[s.btn, s.btnGhost]}
                  onPress={() => {
                    setShowAddReceita(false);
                    setShowContaMenu(false);
                    setShowCategoriaReceitaMenu(false);
                  }}
                  disabled={saving}
                >
                  <Text style={[s.btnText, { color: C.text }]}>
                    Cancelar
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[s.btn, { backgroundColor: C.green }]}
                  onPress={adicionarReceita}
                  disabled={saving}
                >
                  {saving ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={s.btnText}>Adicionar</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </KeyboardAvoidingView>
        </Modal>

        {/* Add Despesa */}
        <Modal
          visible={showAddDespesa}
          transparent
          animationType="fade"
          onRequestClose={() => {
            setShowAddDespesa(false);
            setShowContaMenu(false);
            setShowCategoriaDespesaMenu(false);
          }}
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : undefined}
            style={s.backdrop}
          >
            <View style={s.modalCard}>
              <View style={s.modalHeader}>
                <View style={[s.squareIcon, { backgroundColor: C.red }]}>
                  <Ionicons name="add-outline" size={18} color="#fff" />
                </View>
                <Text style={[s.modalTitle, { color: C.red }]}>
                  Adicionar Despesa
                </Text>
              </View>

              <Text style={s.label}>Conta Bancária:</Text>
              <TouchableOpacity
                style={s.selectInput}
                disabled={true}
              >
                <Text style={s.selectText}>{conta.banco}</Text>
                <Ionicons
                  name="lock-closed-outline"
                  size={18}
                  color="#97A1AF"
                />
              </TouchableOpacity>

              <Text style={s.label}>Categoria:</Text>
              <TouchableOpacity
                style={s.selectInput}
                onPress={() =>
                  setShowCategoriaDespesaMenu((v) => !v)
                }
              >
                <Text
                  style={
                    categoriaDesp ? s.selectText : s.selectPlaceholder
                  }
                >
                  {categoriaDesp || "Selecione"}
                </Text>
                <Ionicons
                  name="chevron-down-outline"
                  size={18}
                  color="#97A1AF"
                />
              </TouchableOpacity>
              {showCategoriaDespesaMenu && (
                <View style={s.dropdown}>
                  {despesaChipLabels.map((nome) => (
                    <TouchableOpacity
                      key={nome}
                      style={s.dropdownItem}
                      onPress={() => {
                        setCategoriaDesp(nome);
                        setShowCategoriaDespesaMenu(false);
                      }}
                    >
                      <Text style={s.dropdownText}>{nome}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              <Text style={s.label}>Valor:</Text>
              <TextInput
                style={s.input}
                placeholder="0,00"
                placeholderTextColor="#97A1AF"
                keyboardType="decimal-pad"
                value={valorDesp}
                onChangeText={setValorDesp}
              />

              <View style={{ flexDirection: "row", gap: 12, marginTop: 10 }}>
                <TouchableOpacity
                  style={[s.btn, s.btnGhost]}
                  onPress={() => {
                    setShowAddDespesa(false);
                    setShowContaMenu(false);
                    setShowCategoriaDespesaMenu(false);
                  }}
                  disabled={saving}
                >
                  <Text style={[s.btnText, { color: C.text }]}>
                    Cancelar
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[s.btn, { backgroundColor: C.red }]}
                  onPress={adicionarDespesa}
                  disabled={saving}
                >
                  {saving ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={s.btnText}>Adicionar</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </KeyboardAvoidingView>
        </Modal>

        {/* Add Transferência */}
        <Modal
          visible={showAddTransfer}
          transparent
          animationType="fade"
          onRequestClose={() => setShowAddTransfer(false)}
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : undefined}
            style={s.backdrop}
          >
            <View style={s.modalCard}>
              <View style={s.modalHeader}>
                <View style={[s.squareIcon, { backgroundColor: C.navy }]}>
                  <Ionicons name="repeat-outline" size={18} color="#fff" />
                </View>
                <Text style={[s.modalTitle, { color: C.navy }]}>
                  Adicionar Transferência
                </Text>
              </View>

              <Text style={s.label}>Conta Bancária (Origem):</Text>
              <View style={s.selectWrap}>
                {contasDisponiveis.map((b) => (
                  <TouchableOpacity
                    key={b}
                    onPress={() => setOrigem(b)}
                    style={[
                      s.tag,
                      origem === b && { backgroundColor: C.navy },
                    ]}
                  >
                    <Text
                      style={[
                        s.tagText,
                        origem === b && { color: "#fff" },
                      ]}
                    >
                      {b}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={s.label}>Conta Bancária (Destino):</Text>
              <View style={s.selectWrap}>
                {contasDisponiveis.map((b) => (
                  <TouchableOpacity
                    key={b}
                    onPress={() => setDestino(b)}
                    style={[
                      s.tag,
                      destino === b && { backgroundColor: C.navy },
                    ]}
                  >
                    <Text
                      style={[
                        s.tagText,
                        destino === b && { color: "#fff" },
                      ]}
                    >
                      {b}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={s.label}>Valor:</Text>
              <TextInput
                style={s.input}
                placeholder="0,00"
                placeholderTextColor="#97A1AF"
                keyboardType="decimal-pad"
                value={valorTransf}
                onChangeText={setValorTransf}
              />

              <View style={{ flexDirection: "row", gap: 12, marginTop: 10 }}>
                <TouchableOpacity
                  style={[s.btn, s.btnGhost]}
                  onPress={() => setShowAddTransfer(false)}
                  disabled={saving}
                >
                  <Text style={[s.btnText, { color: C.text }]}>
                    Cancelar
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[s.btn, { backgroundColor: C.navy }]}
                  onPress={confirmarTransferencia}
                  disabled={saving}
                >
                  {saving ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={s.btnText}>Adicionar</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </KeyboardAvoidingView>
        </Modal>

        {/* DELETE - MODAL */}
        <Modal
          visible={showDelete}
          transparent
          animationType="fade"
          onRequestClose={() => setShowDelete(false)}
        >
          <View style={s.backdrop}>
            <View style={s.modalCard}>
              <View style={s.modalHeader}>
                <View
                  style={[
                    s.dot,
                    { backgroundColor: C.navy, width: 36, height: 36 },
                  ]}
                />
                <Text style={[s.modalTitle, { color: C.text }]}>
                  {conta.banco}
                </Text>
                <View style={{ marginLeft: "auto" }}>
                  <Ionicons name="trash-outline" size={18} color={C.text} />
                </View>
              </View>

              <Text style={{ color: C.text, marginBottom: 16 }}>
                Tem certeza que deseja deletar o{" "}
                {current?.categoria === 'Investimento' ? 'investimento' : current?.tipo === "despesa" ? "despesa" : "receita"}?
              </Text>

              <View style={{ flexDirection: "row", gap: 12 }}>
                <TouchableOpacity
                  style={[s.btn, s.btnGhost]}
                  onPress={() => setShowDelete(false)}
                  disabled={deleting}
                >
                  <Text style={[s.btnText, { color: C.text }]}>
                    Cancelar
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[s.btn, { backgroundColor: C.red }]}
                  onPress={confirmarExcluir}
                  disabled={deleting}
                >
                  {deleting ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={s.btnText}>Deletar</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        {/* MENU DO "+" */}
        <Modal
          visible={showAddMenu}
          transparent
          animationType="fade"
          onRequestClose={() => setShowAddMenu(false)}
        >
          <TouchableOpacity
            style={s.backdrop}
            activeOpacity={1}
            onPress={() => setShowAddMenu(false)}
          >
            <View
              style={[s.modalCard, { paddingVertical: 10 }]}
              onStartShouldSetResponder={() => true}
            >
              {/* Receita */}
              <TouchableOpacity
                style={s.menuItem}
                onPress={() => {
                  setContaEdit(conta.banco);
                  setCategoriaEdit(receitaChipLabels[0] ?? "");
                  setValorEdit("");
                  setShowAddMenu(false);
                  setShowContaMenu(false);
                  setShowCategoriaReceitaMenu(false);
                  setShowAddReceita(true);
                }}
              >
                <View style={[s.squareIcon, { backgroundColor: C.green }]}>
                  <Ionicons name="add-outline" size={18} color="#fff" />
                </View>
                <Text style={[s.menuText, { color: C.green }]}>
                  Adicionar Receita
                </Text>
              </TouchableOpacity>

              {/* Despesa */}
              <TouchableOpacity
                style={s.menuItem}
                onPress={() => {
                  setContaEdit(conta.banco);
                  setCategoriaDesp(despesaChipLabels[0] ?? "");
                  setValorDesp("");
                  setShowAddMenu(false);
                  setShowContaMenu(false);
                  setShowCategoriaDespesaMenu(false);
                  setShowAddDespesa(true);
                }}
              >
                <View style={[s.squareIcon, { backgroundColor: C.red }]}>
                  <Ionicons name="add-outline" size={18} color="#fff" />
                </View>
                <Text style={[s.menuText, { color: C.red }]}>
                  Adicionar Despesa
                </Text>
              </TouchableOpacity>

              {/* Transferência */}
              <TouchableOpacity
                style={s.menuItem}
                onPress={() => {
                  setOrigem(conta.banco);
                  setDestino(
                    contasDisponiveis.find((c) => c !== conta.banco) ??
                      conta.banco
                  );
                  setValorTransf("");
                  setShowAddMenu(false);
                  setShowAddTransfer(true);
                }}
              >
                <View style={[s.squareIcon, { backgroundColor: C.navy }]}>
                  <Ionicons name="repeat-outline" size={18} color="#fff" />
                </View>
                <Text style={[s.menuText, { color: C.navy }]}>
                  Adicionar Transferência
                </Text>
              </TouchableOpacity>

              {/* Investimento */}
              <TouchableOpacity
                style={s.menuItem}
                onPress={() => {
                  setInvConta(conta.banco); // Garante que a conta atual é preenchida
                  setInvObjetivo("");
                  setInvTipo(tiposInv[0] ?? ""); // Garante que o estado inicial é preenchido
                  setInvVenc(""); 
                  setInvValor("");
                  setInvRend("");
                  setShowAddMenu(false);
                  setShowAddInvest(true);
                }}
              >
                <View style={[s.squareIcon, { backgroundColor: C.navy }]}>
                  <Ionicons name="stats-chart-outline" size={18} color="#fff" />
                </View>
                <Text style={[s.menuText, { color: C.navy }]}>
                  Adicionar Investimento
                </Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </Modal>

        {/* Add Receita */}
        <Modal
          visible={showAddReceita}
          transparent
          animationType="fade"
          onRequestClose={() => {
            setShowAddReceita(false);
            setShowContaMenu(false);
            setShowCategoriaReceitaMenu(false);
          }}
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : undefined}
            style={s.backdrop}
          >
            <View style={s.modalCard}>
              <View style={s.modalHeader}>
                <View style={[s.squareIcon, { backgroundColor: C.green }]}>
                  <Ionicons name="add-outline" size={18} color="#fff" />
                </View>
                <Text style={[s.modalTitle, { color: C.green }]}>
                  Adicionar Receita
                </Text>
              </View>

              <Text style={s.label}>Conta Bancária:</Text>
              <TouchableOpacity
                style={s.selectInput}
                disabled={true} // Desabilitado para garantir que seja a conta atual
              >
                <Text style={s.selectText}>{conta.banco}</Text>
                <Ionicons
                  name="lock-closed-outline"
                  size={18}
                  color="#97A1AF"
                />
              </TouchableOpacity>

              <Text style={s.label}>Categoria:</Text>
              <TouchableOpacity
                style={s.selectInput}
                onPress={() =>
                  setShowCategoriaReceitaMenu((v) => !v)
                }
              >
                <Text
                  style={
                    categoriaEdit ? s.selectText : s.selectPlaceholder
                  }
                >
                  {categoriaEdit || "Selecione"}
                </Text>
                <Ionicons
                  name="chevron-down-outline"
                  size={18}
                  color="#97A1AF"
                />
              </TouchableOpacity>
              {showCategoriaReceitaMenu && (
                <View style={s.dropdown}>
                  {receitaChipLabels.map((nome) => (
                    <TouchableOpacity
                      key={nome}
                      style={s.dropdownItem}
                      onPress={() => {
                        setCategoriaEdit(nome);
                        setShowCategoriaReceitaMenu(false);
                      }}
                    >
                      <Text style={s.dropdownText}>{nome}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              <Text style={s.label}>Valor:</Text>
              <TextInput
                style={s.input}
                placeholder="0,00"
                placeholderTextColor="#97A1AF"
                keyboardType="decimal-pad"
                value={valorEdit}
                onChangeText={setValorEdit}
              />

              <View style={{ flexDirection: "row", gap: 12, marginTop: 10 }}>
                <TouchableOpacity
                  style={[s.btn, s.btnGhost]}
                  onPress={() => {
                    setShowAddReceita(false);
                    setShowContaMenu(false);
                    setShowCategoriaReceitaMenu(false);
                  }}
                  disabled={saving}
                >
                  <Text style={[s.btnText, { color: C.text }]}>
                    Cancelar
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[s.btn, { backgroundColor: C.green }]}
                  onPress={adicionarReceita}
                  disabled={saving}
                >
                  {saving ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={s.btnText}>Adicionar</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </KeyboardAvoidingView>
        </Modal>

        {/* Add Despesa */}
        <Modal
          visible={showAddDespesa}
          transparent
          animationType="fade"
          onRequestClose={() => {
            setShowAddDespesa(false);
            setShowContaMenu(false);
            setShowCategoriaDespesaMenu(false);
          }}
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : undefined}
            style={s.backdrop}
          >
            <View style={s.modalCard}>
              <View style={s.modalHeader}>
                <View style={[s.squareIcon, { backgroundColor: C.red }]}>
                  <Ionicons name="add-outline" size={18} color="#fff" />
                </View>
                <Text style={[s.modalTitle, { color: C.red }]}>
                  Adicionar Despesa
                </Text>
              </View>

              <Text style={s.label}>Conta Bancária:</Text>
              <TouchableOpacity
                style={s.selectInput}
                disabled={true}
              >
                <Text style={s.selectText}>{conta.banco}</Text>
                <Ionicons
                  name="lock-closed-outline"
                  size={18}
                  color="#97A1AF"
                />
              </TouchableOpacity>

              <Text style={s.label}>Categoria:</Text>
              <TouchableOpacity
                style={s.selectInput}
                onPress={() =>
                  setShowCategoriaDespesaMenu((v) => !v)
                }
              >
                <Text
                  style={
                    categoriaDesp ? s.selectText : s.selectPlaceholder
                  }
                >
                  {categoriaDesp || "Selecione"}
                </Text>
                <Ionicons
                  name="chevron-down-outline"
                  size={18}
                  color="#97A1AF"
                />
              </TouchableOpacity>
              {showCategoriaDespesaMenu && (
                <View style={s.dropdown}>
                  {despesaChipLabels.map((nome) => (
                    <TouchableOpacity
                      key={nome}
                      style={s.dropdownItem}
                      onPress={() => {
                        setCategoriaDesp(nome);
                        setShowCategoriaDespesaMenu(false);
                      }}
                    >
                      <Text style={s.dropdownText}>{nome}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              <Text style={s.label}>Valor:</Text>
              <TextInput
                style={s.input}
                placeholder="0,00"
                placeholderTextColor="#97A1AF"
                keyboardType="decimal-pad"
                value={valorDesp}
                onChangeText={setValorDesp}
              />

              <View style={{ flexDirection: "row", gap: 12, marginTop: 10 }}>
                <TouchableOpacity
                  style={[s.btn, s.btnGhost]}
                  onPress={() => {
                    setShowAddDespesa(false);
                    setShowContaMenu(false);
                    setShowCategoriaDespesaMenu(false);
                  }}
                  disabled={saving}
                >
                  <Text style={[s.btnText, { color: C.text }]}>
                    Cancelar
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[s.btn, { backgroundColor: C.red }]}
                  onPress={adicionarDespesa}
                  disabled={saving}
                >
                  {saving ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={s.btnText}>Adicionar</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </KeyboardAvoidingView>
        </Modal>

        {/* Add Transferência */}
        <Modal
          visible={showAddTransfer}
          transparent
          animationType="fade"
          onRequestClose={() => setShowAddTransfer(false)}
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : undefined}
            style={s.backdrop}
          >
            <View style={s.modalCard}>
              <View style={s.modalHeader}>
                <View style={[s.squareIcon, { backgroundColor: C.navy }]}>
                  <Ionicons name="repeat-outline" size={18} color="#fff" />
                </View>
                <Text style={[s.modalTitle, { color: C.navy }]}>
                  Adicionar Transferência
                </Text>
              </View>

              <Text style={s.label}>Conta Bancária (Origem):</Text>
              <View style={s.selectWrap}>
                {contasDisponiveis.map((b) => (
                  <TouchableOpacity
                    key={b}
                    onPress={() => setOrigem(b)}
                    style={[
                      s.tag,
                      origem === b && { backgroundColor: C.navy },
                    ]}
                  >
                    <Text
                      style={[
                        s.tagText,
                        origem === b && { color: "#fff" },
                      ]}
                    >
                      {b}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={s.label}>Conta Bancária (Destino):</Text>
              <View style={s.selectWrap}>
                {contasDisponiveis.map((b) => (
                  <TouchableOpacity
                    key={b}
                    onPress={() => setDestino(b)}
                    style={[
                      s.tag,
                      destino === b && { backgroundColor: C.navy },
                    ]}
                  >
                    <Text
                      style={[
                        s.tagText,
                        destino === b && { color: "#fff" },
                      ]}
                    >
                      {b}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={s.label}>Valor:</Text>
              <TextInput
                style={s.input}
                placeholder="0,00"
                placeholderTextColor="#97A1AF"
                keyboardType="decimal-pad"
                value={valorTransf}
                onChangeText={setValorTransf}
              />

              <View style={{ flexDirection: "row", gap: 12, marginTop: 10 }}>
                <TouchableOpacity
                  style={[s.btn, s.btnGhost]}
                  onPress={() => setShowAddTransfer(false)}
                  disabled={saving}
                >
                  <Text style={[s.btnText, { color: C.text }]}>
                    Cancelar
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[s.btn, { backgroundColor: C.navy }]}
                  onPress={confirmarTransferencia}
                  disabled={saving}
                >
                  {saving ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={s.btnText}>Adicionar</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </KeyboardAvoidingView>
        </Modal>

        {/* DELETE - MODAL */}
        <Modal
          visible={showDelete}
          transparent
          animationType="fade"
          onRequestClose={() => setShowDelete(false)}
        >
          <View style={s.backdrop}>
            <View style={s.modalCard}>
              <View style={s.modalHeader}>
                <View
                  style={[
                    s.dot,
                    { backgroundColor: C.navy, width: 36, height: 36 },
                  ]}
                />
                <Text style={[s.modalTitle, { color: C.text }]}>
                  {conta.banco}
                </Text>
                <View style={{ marginLeft: "auto" }}>
                  <Ionicons name="trash-outline" size={18} color={C.text} />
                </View>
              </View>

              <Text style={{ color: C.text, marginBottom: 16 }}>
                Tem certeza que deseja deletar o{" "}
                {current?.categoria === 'Investimento' ? 'investimento' : current?.tipo === "despesa" ? "despesa" : "receita"}?
              </Text>

              <View style={{ flexDirection: "row", gap: 12 }}>
                <TouchableOpacity
                  style={[s.btn, s.btnGhost]}
                  onPress={() => setShowDelete(false)}
                  disabled={deleting}
                >
                  <Text style={[s.btnText, { color: C.text }]}>
                    Cancelar
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[s.btn, { backgroundColor: C.red }]}
                  onPress={confirmarExcluir}
                  disabled={deleting}
                >
                  {deleting ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={s.btnText}>Deletar</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>

        {/* MENU DO "+" */}
        <Modal
          visible={showAddMenu}
          transparent
          animationType="fade"
          onRequestClose={() => setShowAddMenu(false)}
        >
          <TouchableOpacity
            style={s.backdrop}
            activeOpacity={1}
            onPress={() => setShowAddMenu(false)}
          >
            <View
              style={[s.modalCard, { paddingVertical: 10 }]}
              onStartShouldSetResponder={() => true}
            >
              {/* Receita */}
              <TouchableOpacity
                style={s.menuItem}
                onPress={() => {
                  setContaEdit(conta.banco);
                  setCategoriaEdit(receitaChipLabels[0] ?? "");
                  setValorEdit("");
                  setShowAddMenu(false);
                  setShowContaMenu(false);
                  setShowCategoriaReceitaMenu(false);
                  setShowAddReceita(true);
                }}
              >
                <View style={[s.squareIcon, { backgroundColor: C.green }]}>
                  <Ionicons name="add-outline" size={18} color="#fff" />
                </View>
                <Text style={[s.menuText, { color: C.green }]}>
                  Adicionar Receita
                </Text>
              </TouchableOpacity>

              {/* Despesa */}
              <TouchableOpacity
                style={s.menuItem}
                onPress={() => {
                  setContaEdit(conta.banco);
                  setCategoriaDesp(despesaChipLabels[0] ?? "");
                  setValorDesp("");
                  setShowAddMenu(false);
                  setShowContaMenu(false);
                  setShowCategoriaDespesaMenu(false);
                  setShowAddDespesa(true);
                }}
              >
                <View style={[s.squareIcon, { backgroundColor: C.red }]}>
                  <Ionicons name="add-outline" size={18} color="#fff" />
                </View>
                <Text style={[s.menuText, { color: C.red }]}>
                  Adicionar Despesa
                </Text>
              </TouchableOpacity>

              {/* Transferência */}
              <TouchableOpacity
                style={s.menuItem}
                onPress={() => {
                  setOrigem(conta.banco);
                  setDestino(
                    contasDisponiveis.find((c) => c !== conta.banco) ??
                      conta.banco
                  );
                  setValorTransf("");
                  setShowAddMenu(false);
                  setShowAddTransfer(true);
                }}
              >
                <View style={[s.squareIcon, { backgroundColor: C.navy }]}>
                  <Ionicons name="repeat-outline" size={18} color="#fff" />
                </View>
                <Text style={[s.menuText, { color: C.navy }]}>
                  Adicionar Transferência
                </Text>
              </TouchableOpacity>

              {/* Investimento */}
              <TouchableOpacity
                style={s.menuItem}
                onPress={() => {
                  setInvConta(conta.banco); // Garante que a conta atual é preenchida
                  setInvObjetivo("");
                  setInvTipo(tiposInv[0] ?? ""); // Garante que o estado inicial é preenchido
                  setInvVenc(""); 
                  setInvValor("");
                  setInvRend("");
                  setShowAddMenu(false);
                  setShowAddInvest(true);
                }}
              >
                <View style={[s.squareIcon, { backgroundColor: C.navy }]}>
                  <Ionicons name="stats-chart-outline" size={18} color="#fff" />
                </View>
                <Text style={[s.menuText, { color: C.navy }]}>
                  Adicionar Investimento
                </Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </Modal>

        {/* Add Receita */}
        <Modal
          visible={showAddReceita}
          transparent
          animationType="fade"
          onRequestClose={() => {
            setShowAddReceita(false);
            setShowContaMenu(false);
            setShowCategoriaReceitaMenu(false);
          }}
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : undefined}
            style={s.backdrop}
          >
            <View style={s.modalCard}>
              <View style={s.modalHeader}>
                <View style={[s.squareIcon, { backgroundColor: C.green }]}>
                  <Ionicons name="add-outline" size={18} color="#fff" />
                </View>
                <Text style={[s.modalTitle, { color: C.green }]}>
                  Adicionar Receita
                </Text>
              </View>

              <Text style={s.label}>Conta Bancária:</Text>
              <TouchableOpacity
                style={s.selectInput}
                disabled={true} // Desabilitado para garantir que seja a conta atual
              >
                <Text style={s.selectText}>{conta.banco}</Text>
                <Ionicons
                  name="lock-closed-outline"
                  size={18}
                  color="#97A1AF"
                />
              </TouchableOpacity>

              <Text style={s.label}>Categoria:</Text>
              <TouchableOpacity
                style={s.selectInput}
                onPress={() =>
                  setShowCategoriaReceitaMenu((v) => !v)
                }
              >
                <Text
                  style={
                    categoriaEdit ? s.selectText : s.selectPlaceholder
                  }
                >
                  {categoriaEdit || "Selecione"}
                </Text>
                <Ionicons
                  name="chevron-down-outline"
                  size={18}
                  color="#97A1AF"
                />
              </TouchableOpacity>
              {showCategoriaReceitaMenu && (
                <View style={s.dropdown}>
                  {receitaChipLabels.map((nome) => (
                    <TouchableOpacity
                      key={nome}
                      style={s.dropdownItem}
                      onPress={() => {
                        setCategoriaEdit(nome);
                        setShowCategoriaReceitaMenu(false);
                      }}
                    >
                      <Text style={s.dropdownText}>{nome}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              <Text style={s.label}>Valor:</Text>
              <TextInput
                style={s.input}
                placeholder="0,00"
                placeholderTextColor="#97A1AF"
                keyboardType="decimal-pad"
                value={valorEdit}
                onChangeText={setValorEdit}
              />

              <View style={{ flexDirection: "row", gap: 12, marginTop: 10 }}>
                <TouchableOpacity
                  style={[s.btn, s.btnGhost]}
                  onPress={() => {
                    setShowAddReceita(false);
                    setShowContaMenu(false);
                    setShowCategoriaReceitaMenu(false);
                  }}
                  disabled={saving}
                >
                  <Text style={[s.btnText, { color: C.text }]}>
                    Cancelar
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[s.btn, { backgroundColor: C.green }]}
                  onPress={adicionarReceita}
                  disabled={saving}
                >
                  {saving ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={s.btnText}>Adicionar</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </KeyboardAvoidingView>
        </Modal>

        {/* Add Despesa */}
        <Modal
          visible={showAddDespesa}
          transparent
          animationType="fade"
          onRequestClose={() => {
            setShowAddDespesa(false);
            setShowContaMenu(false);
            setShowCategoriaDespesaMenu(false);
          }}
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : undefined}
            style={s.backdrop}
          >
            <View style={s.modalCard}>
              <View style={s.modalHeader}>
                <View style={[s.squareIcon, { backgroundColor: C.red }]}>
                  <Ionicons name="add-outline" size={18} color="#fff" />
                </View>
                <Text style={[s.modalTitle, { color: C.red }]}>
                  Adicionar Despesa
                </Text>
              </View>

              <Text style={s.label}>Conta Bancária:</Text>
              <TouchableOpacity
                style={s.selectInput}
                disabled={true}
              >
                <Text style={s.selectText}>{conta.banco}</Text>
                <Ionicons
                  name="lock-closed-outline"
                  size={18}
                  color="#97A1AF"
                />
              </TouchableOpacity>

              <Text style={s.label}>Categoria:</Text>
              <TouchableOpacity
                style={s.selectInput}
                onPress={() =>
                  setShowCategoriaDespesaMenu((v) => !v)
                }
              >
                <Text
                  style={
                    categoriaDesp ? s.selectText : s.selectPlaceholder
                  }
                >
                  {categoriaDesp || "Selecione"}
                </Text>
                <Ionicons
                  name="chevron-down-outline"
                  size={18}
                  color="#97A1AF"
                />
              </TouchableOpacity>
              {showCategoriaDespesaMenu && (
                <View style={s.dropdown}>
                  {despesaChipLabels.map((nome) => (
                    <TouchableOpacity
                      key={nome}
                      style={s.dropdownItem}
                      onPress={() => {
                        setCategoriaDesp(nome);
                        setShowCategoriaDespesaMenu(false);
                      }}
                    >
                      <Text style={s.dropdownText}>{nome}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}

              <Text style={s.label}>Valor:</Text>
              <TextInput
                style={s.input}
                placeholder="0,00"
                placeholderTextColor="#97A1AF"
                keyboardType="decimal-pad"
                value={valorDesp}
                onChangeText={setValorDesp}
              />

              <View style={{ flexDirection: "row", gap: 12, marginTop: 10 }}>
                <TouchableOpacity
                  style={[s.btn, s.btnGhost]}
                  onPress={() => {
                    setShowAddDespesa(false);
                    setShowContaMenu(false);
                    setShowCategoriaDespesaMenu(false);
                  }}
                  disabled={saving}
                >
                  <Text style={[s.btnText, { color: C.text }]}>
                    Cancelar
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[s.btn, { backgroundColor: C.red }]}
                  onPress={adicionarDespesa}
                  disabled={saving}
                >
                  {saving ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={s.btnText}>Adicionar</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </KeyboardAvoidingView>
        </Modal>

        {/* Add Transferência */}
        <Modal
          visible={showAddTransfer}
          transparent
          animationType="fade"
          onRequestClose={() => setShowAddTransfer(false)}
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : undefined}
            style={s.backdrop}
          >
            <View style={s.modalCard}>
              <View style={s.modalHeader}>
                <View style={[s.squareIcon, { backgroundColor: C.navy }]}>
                  <Ionicons name="repeat-outline" size={18} color="#fff" />
                </View>
                <Text style={[s.modalTitle, { color: C.navy }]}>
                  Adicionar Transferência
                </Text>
              </View>

              <Text style={s.label}>Conta Bancária (Origem):</Text>
              <View style={s.selectWrap}>
                {contasDisponiveis.map((b) => (
                  <TouchableOpacity
                    key={b}
                    onPress={() => setOrigem(b)}
                    style={[
                      s.tag,
                      origem === b && { backgroundColor: C.navy },
                    ]}
                  >
                    <Text
                      style={[
                        s.tagText,
                        origem === b && { color: "#fff" },
                      ]}
                    >
                      {b}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={s.label}>Conta Bancária (Destino):</Text>
              <View style={s.selectWrap}>
                {contasDisponiveis.map((b) => (
                  <TouchableOpacity
                    key={b}
                    onPress={() => setDestino(b)}
                    style={[
                      s.tag,
                      destino === b && { backgroundColor: C.navy },
                    ]}
                  >
                    <Text
                      style={[
                        s.tagText,
                        destino === b && { color: "#fff" },
                      ]}
                    >
                      {b}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={s.label}>Valor:</Text>
              <TextInput
                style={s.input}
                placeholder="0,00"
                placeholderTextColor="#97A1AF"
                keyboardType="decimal-pad"
                value={valorTransf}
                onChangeText={setValorTransf}
              />

              <View style={{ flexDirection: "row", gap: 12, marginTop: 10 }}>
                <TouchableOpacity
                  style={[s.btn, s.btnGhost]}
                  onPress={() => setShowAddTransfer(false)}
                  disabled={saving}
                >
                  <Text style={[s.btnText, { color: C.text }]}>
                    Cancelar
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[s.btn, { backgroundColor: C.navy }]}
                  onPress={confirmarTransferencia}
                  disabled={saving}
                >
                  {saving ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={s.btnText}>Adicionar</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </KeyboardAvoidingView>
        </Modal>

        {/* Add Investimento */}
        <Modal
          visible={showAddInvest}
          transparent
          animationType="fade"
          onRequestClose={() => {
            setShowAddInvest(false);
            setShowCategoriaInvestimentoMenu(false); // Fecha o dropdown ao fechar o modal principal
          }}
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : undefined}
            style={s.backdrop}
          >
            <View style={s.modalCard}>
              <View style={s.modalHeader}>
                <View style={[s.squareIcon, { backgroundColor: C.navy }]}>
                  <Ionicons
                    name="stats-chart-outline"
                    size={18}
                    color="#fff"
                  />
                </View>
                <Text style={[s.modalTitle, { color: C.navy }]}>
                  Adicionar Investimento
                </Text>
              </View>

              {/* CAMPO DE TEXTO (Apenas Leitura): CONTA BANCÁRIA (TRAVADO) */}
              <Text style={s.label}>Conta Bancária (Atual):</Text>
              <TouchableOpacity
                style={s.selectInput}
                disabled={true}
              >
                <Text style={s.selectText}>{conta.banco}</Text>
                <Ionicons
                  name="lock-closed-outline"
                  size={18}
                  color="#97A1AF"
                />
              </TouchableOpacity>


              {/* CAMPO DE DIGITAÇÃO: OBJETIVO */}
              <Text style={s.label}>Objetivo:</Text>
              <TextInput
                style={s.input}
                placeholder="Digite o objetivo (Ex: Aposentadoria)"
                placeholderTextColor="#97A1AF"
                value={invObjetivo}
                onChangeText={setInvObjetivo}
              />

              <View style={{ flexDirection: "row", gap: 12 }}>
                <View style={{ flex: 1 }}>
                  {/* CAMPO DE DIGITAÇÃO: VENCIMENTO (MM/AAAA) */}
                  <Text style={s.label}>Vencimento (MM/AAAA):</Text>
                  <TextInput
                    style={s.input}
                    placeholder="Ex: 10/2028"
                    placeholderTextColor="#97A1AF"
                    keyboardType="numbers-and-punctuation"
                    value={invVenc}
                    onChangeText={setInvVenc}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  {/* CAMPO DE SELEÇÃO: TIPO (LISTA/DROPDOWN) */}
                  <Text style={s.label}>Tipo:</Text>
                  <TouchableOpacity
                    style={s.selectInput}
                    onPress={() =>
                      setShowCategoriaInvestimentoMenu((v) => !v)
                    }
                  >
                    <Text
                      style={
                        invTipo ? s.selectText : s.selectPlaceholder
                      }
                    >
                      {invTipo || "Selecione"}
                    </Text>
                    <Ionicons
                      name="chevron-down-outline"
                      size={18}
                      color="#97A1AF"
                    />
                  </TouchableOpacity>
                  {showCategoriaInvestimentoMenu && (
                    <View style={[s.dropdown, { top: 90, left: 18, right: 18, width: '90%' }]}>
                      {tiposInv.map((t) => (
                        <TouchableOpacity
                          key={t}
                          style={s.dropdownItem}
                          onPress={() => {
                            setInvTipo(t);
                            setShowCategoriaInvestimentoMenu(false);
                          }}
                        >
                          <Text style={s.dropdownText}>{t}</Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  )}
                </View>
              </View>

              <View style={{ flexDirection: "row", gap: 12 }}>
                <View style={{ flex: 1 }}>
                  <Text style={s.label}>Valor:</Text>
                  <TextInput
                    style={s.input}
                    placeholder="0,00"
                    placeholderTextColor="#97A1AF"
                    keyboardType="decimal-pad"
                    value={invValor}
                    onChangeText={setInvValor}
                  />
                </View>
                <View style={{ flex: 1 }}>
                  {/* CAMPO DE DIGITAÇÃO: RENDIMENTO (DINÂMICO) */}
                  <Text style={s.label}>Rendimento (Opcional %):</Text>
                  <TextInput
                    style={s.input}
                    placeholder="0,00"
                    placeholderTextColor="#97A1AF"
                    keyboardType="decimal-pad"
                    value={invRend}
                    onChangeText={setInvRend}
                  />
                </View>
              </View>

              <View style={{ flexDirection: "row", gap: 12, marginTop: 10 }}>
                <TouchableOpacity
                  style={[s.btn, s.btnGhost]}
                  onPress={() => setShowAddInvest(false)}
                  disabled={saving}
                >
                  <Text style={[s.btnText, { color: C.text }]}>
                    Cancelar
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[s.btn, { backgroundColor: C.navy }]}
                  onPress={adicionarInvestimento}
                  disabled={saving}
                >
                  {saving ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={s.btnText}>Adicionar</Text>
                  )}
                </TouchableOpacity>
              </View>
            </View>
          </KeyboardAvoidingView>
        </Modal>
      </View>
    </SafeAreaView>
  );
}

// =========================================================================
// ESTILOS
// =========================================================================

const s = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: "#fff",
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight ?? 0 : 0,
  },

  container: { flex: 1, backgroundColor: "#fff", padding: 16 },
  center: { flex: 1, alignItems: "center", justifyContent: "center" },

  headerRow: { flexDirection: "row", alignItems: "center", marginBottom: 10 },
  avatar: { width: 60, height: 60, borderRadius: 30, marginRight: 12 },
  title: { fontSize: 22, fontWeight: "800", color: C.text, flex: 1 },
  dot: { width: 20, height: 20, borderRadius: 10 },

  saldoCard: {
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 14,
    backgroundColor: "#fff",
    alignItems: "flex-start",
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },
  saldoLabel: { color: C.sub, fontWeight: "600", marginBottom: 4 },
  saldoValor: { color: C.text, fontWeight: "800", fontSize: 16 },

  infoCard: {
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 10,
    backgroundColor: C.card,
    padding: 12,
    marginTop: 10,
    marginBottom: 12,
    flexDirection: "row",
    gap: 22,
    alignItems: "flex-start",
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 2,
    position: "relative",
  },
  infoCol: { flex: 1 },
  infoLabel: { color: C.text, fontWeight: "700" },
  infoValue: { color: C.sub, marginTop: 2 },

  group: { marginTop: 6, marginBottom: 10 },
  groupDate: { alignSelf: "flex-end", color: C.sub, marginBottom: 6 },

  itemCard: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 8,
    backgroundColor: "#fff",
    shadowColor: "#000",
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
    position: "relative",
  },
  itemCardDespesa: {
    borderColor: "#e3e3e3",
    backgroundColor: "#fff",
  },
  itemCardReceita: {
    borderColor: "#e0ffe0",
    backgroundColor: "#f7fff7",
  },

  itemLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
    gap: 10,
  },
  itemTitle: { fontSize: 15, fontWeight: "500", marginLeft: 8 },
  itemRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    minWidth: 100,
    justifyContent: "flex-end",
  },
  itemValue: { fontWeight: "700", marginRight: 8 },

  iconCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
  },

  dataButtonsContainer: {
    flexDirection: "column",
    alignItems: "flex-end",
    width: 90,
    marginLeft: 8,
  },
  dataText: {
    fontSize: 12,
    color: C.sub,
    marginBottom: 4,
    lineHeight: 12,
  },
  buttonsRow: {
    flexDirection: "row",
    gap: 6,
    justifyContent: "flex-end",
  },
  iconBtn: {
    width: 28,
    height: 28,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: C.border,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
  },

  fab: {
    position: "absolute",
    right: 18,
    bottom: 22,
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: C.text,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 5,
  },

  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.2)",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
  },
  modalCard: {
    width: "100%",
    maxWidth: 460,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 12,
    padding: 16,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 6,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
    gap: 10,
  },
  squareIcon: {
    width: 34,
    height: 34,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  modalTitle: { fontWeight: "800", fontSize: 18 },

  label: { color: C.text, fontWeight: "600", marginTop: 8, marginBottom: 6 },
  input: {
    height: 44,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 15,
    color: C.text,
    backgroundColor: "#fff",
    marginBottom: 8, 
  },

  selectInput: {
    height: 44,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    backgroundColor: "#fff",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  selectText: { color: C.text, fontSize: 15 },
  selectPlaceholder: { color: "#97A1AF", fontSize: 15 },

  dropdown: {
    marginTop: 4,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 8,
    backgroundColor: "#fff",
    overflow: "hidden",
    position: "absolute",
    // Ajustado para se sobrepor corretamente ao formulário
    top: 90, 
    left: 16,
    right: 16,
    zIndex: 100,
    maxHeight: 150,
  },
  dropdownItem: {
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  dropdownText: {
    color: C.text,
    fontSize: 15,
  },

  selectWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
    marginBottom: 8,
  },
  tag: {
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: "#fff",
  },
  tagText: { color: C.text, fontWeight: "600" },

  btn: {
    flex: 1,
    height: 46,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  btnText: { color: "#fff", fontWeight: "700", fontSize: 15 },
  btnGhost: { backgroundColor: "#fff", borderWidth: 1, borderColor: C.text },

  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 12,
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: C.border,
    marginBottom: 10,
  },
  menuText: { fontWeight: "700", fontSize: 16, color: C.text },
});