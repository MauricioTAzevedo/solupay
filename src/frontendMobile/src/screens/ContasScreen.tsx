// src/screens/ContasScreen.tsx
import React, { useEffect, useMemo, useState, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  FlatList,
  Modal,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { BottomTabScreenProps } from "@react-navigation/bottom-tabs";
import { CompositeScreenProps } from "@react-navigation/native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";

import { RootStackParamList } from "../../App";
import { BottomTabParamList } from "../navigation/TabNavigator";
import api from "../services/api";

// IMPORTANTE: Importe suas funções de storage aqui
import { getToken, getUserId, getUser } from "../storage/auth";

type Props = CompositeScreenProps<
  BottomTabScreenProps<BottomTabParamList, "Contas">,
  NativeStackScreenProps<RootStackParamList>
>;

type Conta = {
  id: string;
  banco: string;
  cor: "navy" | "red" | "green";
  tipo?: string;
  saldo?: number;
};

type ApiAccountType = "Conta Corrente" | "Poupança" | "Carteira" | "Outros";
type HeadersLike = Record<string, string>;

/* ===== Maps / Helpers ===== */
const TIPO_MAP_FROM_API: Record<number | string, ApiAccountType> = {
  1: "Conta Corrente",
  2: "Poupança",
  3: "Carteira",
  4: "Outros",
  "Conta Corrente": "Conta Corrente",
  Poupança: "Poupança",
  Carteira: "Carteira",
  Outros: "Outros",
};

const TIPO_MAP_TO_API: Record<string, number> = {
  "Conta Corrente": 1,
  Corrente: 1,
  "Conta salário": 1,
  Salário: 1,
  Poupança: 2,
  Carteira: 3,
  Outros: 4,
};

function toNumber(v: any): number {
  if (typeof v === "number") return Number.isFinite(v) ? v : 0;
  if (typeof v === "string") {
    const n = Number(v.replace(/\./g, "").replace(",", "."));
    return Number.isFinite(n) ? n : 0;
  }
  if (v && typeof v === "object" && "$numberDecimal" in v) {
    const n = Number((v as any).$numberDecimal);
    return Number.isFinite(n) ? n : 0;
  }
  return 0;
}

function normalizeAccountFromApi(raw: any): {
  id: string;
  banco: string;
  tipo: string;
  saldo: number;
} {
  const saldoBruto =
    raw?.saldo ??
    raw?.saldoInicial ??
    raw?.valor ??
    raw?.saldoConta ??
    raw?.saldo_atual ??
    raw?.saldo_inicial ??
    raw?.conta?.saldo ??
    0;

  const tipoChave =
    raw?.tipoConta ?? raw?.tipo ?? raw?.tipo_conta ?? "Conta Corrente";
  const tipoNormalizado: ApiAccountType =
    TIPO_MAP_FROM_API[tipoChave] ||
    (typeof tipoChave === "string"
      ? (TIPO_MAP_FROM_API[tipoChave] as ApiAccountType)
      : "Conta Corrente");

  return {
    id: String(raw?._id ?? raw?.id ?? Date.now().toString()),
    banco: String(raw?.banco ?? raw?.nomeBanco ?? raw?.instituicao ?? ""),
    tipo: tipoNormalizado,
    saldo: toNumber(saldoBruto),
  };
}

/* ===== Headers ===== */
function headersAuth(token: string | null, userId?: string | null): HeadersLike {
  const h: HeadersLike = {};
  if (token) h.Authorization = `Bearer ${token}`;
  if (userId) h["x-user-id"] = String(userId).trim();
  return h;
}

function headersJson(token: string | null, userId?: string | null): HeadersLike {
  return { ...headersAuth(token, userId), "Content-Type": "application/json" };
}

/* ===== Tema/layout ===== */
const COLORS = {
  navy: "#0B1C33",
  red: "#C51616",
  green: "#42B46B",
  border: "#E7ECF3",
  text: "#0C1A2A",
  subtext: "#5B6472",
  bg: "#F4F7FB",
};

export default function ContasScreen({ navigation }: Props) {
  const [loading, setLoading] = useState(true);
  const [contas, setContas] = useState<Conta[]>([]);
  const [busca, setBusca] = useState("");
  const [filtroCor] = useState<Conta["cor"] | null>(null);

  const [showDelete, setShowDelete] = useState(false);
  const [contaSelecionada, setContaSelecionada] = useState<Conta | null>(null);

  const [showAdd, setShowAdd] = useState(false);
  const [novoBanco, setNovoBanco] = useState("");
  const [novoTipo, setNovoTipo] = useState<
    "Corrente" | "Poupança" | "Salário" | "Outros" | ""
  >("");
  const [novoSaldo, setNovoSaldo] = useState("");
  const [novaCor] = useState<Conta["cor"]>("navy");
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Estados de Autenticação
  const [token, setToken] = useState<string | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [userName, setUserName] = useState<string | null>(null);

  /* ========= Buscar contas do usuário ========= */
  const carregarContas = useCallback(async () => {
    try {
      setLoading(true);

      // 1) USA AS FUNÇÕES DO SEU AUTH.TS
      const storedToken = await getToken();
      let uid = await getUserId(); // Pega o ID (pode vir null)
      const userObj = await getUser(); // Objeto completo para pegar nome e ID se precisar

      // Fallback: se uid vier null, tenta pegar do userObj (id, _id, userId, uid)
      if (!uid && userObj) {
        uid =
          (userObj as any)._id ||
          (userObj as any).id ||
          (userObj as any).userId ||
          (userObj as any).uid ||
          null;
      }

      const uidNorm = uid ? String(uid).trim() : null;

      setToken(storedToken);
      setUserId(uidNorm);
      setUserName((userObj as any)?.nome || "Usuário");

      if (!uidNorm) {
        console.warn("⚠️ carregarContas: userId é null (não foi possível resolver o ID do usuário)");
        setContas([]);
        return;
      }

      // 2) Chama GET /contas com autenticação
      const authHeaders = headersAuth(storedToken, uidNorm);
      const res = await api.get("/contas", { headers: authHeaders });
      const dataOk = res.data;

      // 3) Normaliza o formato da resposta
      const listaBruta: any[] = Array.isArray(dataOk)
        ? dataOk
        : dataOk?.contas || dataOk?.data || dataOk?.items || dataOk?.results || [];

      // 4) FILTRA apenas contas do usuário logado
      const somenteUsuario = listaBruta.filter((item) => {
        const donoRaw =
          item?._idUsuario ??
          item?.idUsuario ??
          item?.usuarioId ??
          item?._idusuario ??
          item?.usuario?._id ??
          item?.usuario?.id ??
          item?.userId ??
          item?.id_user ??
          item?.uid;

        if (!donoRaw || !uidNorm) return false;

        const dono = String(donoRaw).trim();
        return dono === uidNorm;
      });

      // Se o filtro não achou nada mas a API retornou dados,
      // usa a lista toda como fallback (caso o backend já filtre por usuário)
      const baseLista =
        somenteUsuario.length > 0 || listaBruta.length === 0
          ? somenteUsuario
          : listaBruta;

      // 5) Normaliza para o tipo Conta usado no front
      const normalizadas: Conta[] = baseLista.map((item, index) => {
        const norm = normalizeAccountFromApi(item);
        const color: Conta["cor"] =
          index % 3 === 0 ? "navy" : index % 3 === 1 ? "red" : "green";

        return {
          id: norm.id,
          banco: norm.banco || "(sem nome)",
          tipo: norm.tipo,
          saldo: norm.saldo,
          cor: color,
        };
      });

      setContas(normalizadas);
    } catch (error: any) {
      console.error("❌ Erro ao buscar contas:", error?.message);
      // Aqui mantemos vazio em caso de erro
      setContas([]);
    } finally {
      setLoading(false);
    }
  }, []);

  /* ========= Carregar ao montar + ao focar na tela ========= */
  useEffect(() => {
    carregarContas();

    const unsubscribe = navigation.addListener("focus", () => {
      carregarContas();
    });

    return unsubscribe;
  }, [navigation, carregarContas]);

  /* ========= Filtro de busca ========= */
  const listaFiltrada = useMemo(() => {
    const byCor = filtroCor ? contas.filter((c) => c.cor === filtroCor) : contas;
    if (!busca.trim()) return byCor;
    const q = busca.toLowerCase();
    return byCor.filter((c) => c.banco.toLowerCase().includes(q));
  }, [contas, filtroCor, busca]);

  /* ========= Ações ========= */
  function abrirDelete(conta: Conta) {
    setContaSelecionada(conta);
    setShowDelete(true);
  }

  async function confirmarDelete() {
    if (!contaSelecionada) return;
    try {
      setDeleting(true);
      const headers = headersAuth(token, userId);
      await api.delete(`/contas/${contaSelecionada.id}`, { headers });
      setContas((prev) => prev.filter((c) => c.id !== contaSelecionada.id));
      setShowDelete(false);
      setContaSelecionada(null);
    } catch (e: any) {
      Alert.alert("Erro", "Não foi possível deletar a conta.");
    } finally {
      setDeleting(false);
    }
  }

  function abrirAdd() {
    setNovoBanco("");
    setNovoTipo("");
    setNovoSaldo("");
    setShowAdd(true);
  }

  async function confirmarAdd() {
    if (!novoBanco.trim()) return;

    // Garante que temos o ID atualizado (fallback via getUser se necessário)
    let currentUserId = userId;

    if (!currentUserId) {
      currentUserId = await getUserId();

      if (!currentUserId) {
        const userObj = await getUser();
        if (userObj) {
          currentUserId =
            (userObj as any)._id ||
            (userObj as any).id ||
            (userObj as any).userId ||
            (userObj as any).uid ||
            null;
        }
      }

      if (currentUserId) {
        currentUserId = String(currentUserId).trim();
        setUserId(currentUserId);
      }
    }

    if (!currentUserId) {
      Alert.alert(
        "Sessão expirada",
        "Não foi possível identificar o usuário. Faça login novamente."
      );
      return;
    }

    const saldoNumber = novoSaldo
      ? Number(novoSaldo.replace(/\./g, "").replace(",", "."))
      : 0;

    const tipoKey = novoTipo || "Corrente";
    const tipoConta = TIPO_MAP_TO_API[tipoKey] ?? 1;

    const body = {
      _idUsuario: currentUserId,
      banco: novoBanco.trim(),
      tipoConta,
      saldo: saldoNumber,
      status: "ativa",
    };

    const headers = headersJson(token, currentUserId);

    try {
      setSaving(true);
      const res = await api.post("/contas", body, { headers });
      const data = res.data;

      const raw = (data as any)?.conta ?? data ?? {};
      const norm = normalizeAccountFromApi(raw);

      const novaConta: Conta = {
        id: norm.id,
        banco: norm.banco || novoBanco.trim(),
        tipo: norm.tipo,
        saldo: norm.saldo ?? saldoNumber,
        cor: novaCor,
      };

      setContas((prev) => [novaConta, ...prev]);
      setShowAdd(false);
    } catch (e: any) {
      console.error("Erro ao criar conta:", e);
      Alert.alert(
        "Erro ao criar conta",
        e?.response?.data?.error || "Tente novamente mais tarde."
      );
    } finally {
      setSaving(false);
    }
  }

  function abrirDetalhe(conta: Conta) {
    navigation.navigate("ContaDetalhe", { id: conta.id });
  }

  const renderItem = ({ item }: { item: Conta }) => (
    <View style={s.cardWrapper}>
      <View style={s.cardItem}>
        <View style={s.rowLeft}>
          <View style={[s.dot, { backgroundColor: COLORS[item.cor] }]} />
          <Text style={s.bankName}>{item.banco}</Text>
        </View>

        <View style={s.rowRight}>
          <TouchableOpacity
            style={s.iconBtn}
            onPress={() => abrirDetalhe(item)}
            accessibilityLabel="Ver detalhes"
          >
            <Ionicons name="search-outline" size={18} color={COLORS.text} />
          </TouchableOpacity>

          <TouchableOpacity
            style={s.iconBtn}
            onPress={() => abrirDelete(item)}
            accessibilityLabel="Excluir conta"
          >
            <Ionicons name="trash-outline" size={18} color={COLORS.text} />
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={s.safeArea}>
      <View style={s.container}>
        <Text style={s.title}>Contas Bancárias</Text>

        {userName && (
          <View style={s.userRow}>
            <Ionicons
              name="person-circle-outline"
              size={22}
              color={COLORS.text}
            />
            <Text style={s.userName}>{userName}</Text>
          </View>
        )}

        <View style={s.searchRow}>
          <View style={s.searchWrap}>
            <TextInput
              value={busca}
              onChangeText={setBusca}
              placeholder="Buscar banco"
              placeholderTextColor="#97A1AF"
              style={s.searchInput}
            />
            <Ionicons name="search-outline" size={18} color={COLORS.text} />
          </View>
        </View>

        {loading ? (
          <View
            style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
          >
            <ActivityIndicator />
          </View>
        ) : (
          <FlatList
            data={listaFiltrada}
            keyExtractor={(i) => i.id}
            renderItem={renderItem}
            ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
            contentContainerStyle={s.listContent}
            showsVerticalScrollIndicator={false}
            ListEmptyComponent={
              <Text style={{ textAlign: "center", color: COLORS.subtext }}>
                Nenhuma conta encontrada.
              </Text>
            }
          />
        )}

        <TouchableOpacity
          style={s.fab}
          onPress={abrirAdd}
          accessibilityLabel="Adicionar conta"
        >
          <Ionicons name="add" size={22} color="#fff" />
        </TouchableOpacity>

        {/* ===== MODAL DELETAR ===== */}
        <Modal
          visible={showDelete}
          transparent
          animationType="fade"
          onRequestClose={() => setShowDelete(false)}
        >
          <View style={s.modalBackdrop}>
            <View style={[s.modalCard, s.modalDeleteCard]}>
              <View style={s.deleteHeaderRow}>
                <View
                  style={[
                    s.dot,
                    { backgroundColor: COLORS[contaSelecionada?.cor ?? "green"] },
                  ]}
                />
                <Text style={[s.bankName, { fontSize: 16 }]}>
                  {contaSelecionada?.banco}
                </Text>

                <View style={s.deleteIconCircle}>
                  <Ionicons name="trash-outline" size={18} color={COLORS.text} />
                </View>
              </View>

              <Text style={s.deleteText}>
                Tem certeza que deseja deletar a conta?
              </Text>

              <View style={s.modalButtonsRow}>
                <TouchableOpacity
                  style={[s.btn, s.btnGhost]}
                  onPress={() => setShowDelete(false)}
                  disabled={deleting}
                >
                  <Text style={[s.btnText, { color: COLORS.text }]}>
                    Cancelar
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[s.btn, s.btnDelete]}
                  onPress={confirmarDelete}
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

        {/* ===== MODAL ADICIONAR ===== */}
        <Modal
          visible={showAdd}
          transparent
          animationType="fade"
          onRequestClose={() => setShowAdd(false)}
        >
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : undefined}
            style={s.modalBackdrop}
          >
            <View style={[s.modalCard, s.modalAddCard]}>
              <View style={s.addHeaderRow}>
                <View style={s.squareIcon}>
                  <Ionicons name="add-outline" size={18} color="#fff" />
                </View>
                <Text style={[s.bankName, { fontSize: 18 }]}>
                  Adicionar Conta
                </Text>
              </View>

              <View style={s.fieldGroup}>
                <Text style={s.inputLabel}>Banco:</Text>
                <TextInput
                  value={novoBanco}
                  onChangeText={setNovoBanco}
                  placeholder="Banco A"
                  placeholderTextColor="#97A1AF"
                  style={s.input}
                />
              </View>

              <View style={s.fieldGroup}>
                <Text style={s.inputLabel}>Tipo de Conta:</Text>
                <TextInput
                  value={novoTipo}
                  onChangeText={(txt) => setNovoTipo(txt as any)}
                  placeholder="Tipo A"
                  placeholderTextColor="#97A1AF"
                  style={s.input}
                />
              </View>

              <View style={s.fieldGroup}>
                <Text style={s.inputLabel}>Saldo:</Text>
                <TextInput
                  value={novoSaldo}
                  onChangeText={setNovoSaldo}
                  placeholder="0,00"
                  keyboardType="decimal-pad"
                  placeholderTextColor="#97A1AF"
                  style={s.input}
                />
              </View>

              <View style={s.modalButtonsRow}>
                <TouchableOpacity
                  style={[s.btn, s.btnGhost]}
                  onPress={() => setShowAdd(false)}
                  disabled={saving}
                >
                  <Text style={[s.btnText, { color: COLORS.text }]}>
                    Cancelar
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={[s.btn, s.btnPrimary]}
                  onPress={confirmarAdd}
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

/* ===== Estilos ===== */
const s = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  container: {
    flex: 1,
    backgroundColor: COLORS.bg,
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    color: COLORS.text,
    marginBottom: 4,
  },
  userRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  userName: {
    marginLeft: 6,
    color: COLORS.text,
    fontSize: 14,
    fontWeight: "500",
  },
  searchRow: {
    marginBottom: 18,
  },
  searchWrap: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    height: 40,
    backgroundColor: "#fff",
  },
  searchInput: {
    flex: 1,
    color: COLORS.text,
    paddingVertical: 4,
    marginRight: 8,
  },
  listContent: {
    paddingBottom: 80,
  },
  cardWrapper: {
    width: "100%",
  },
  cardItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 12,
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  rowLeft: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  dot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    marginRight: 12,
  },
  bankName: {
    color: COLORS.text,
    fontWeight: "600",
    fontSize: 14,
  },
  rowRight: {
    flexDirection: "row",
    alignItems: "center",
  },
  iconBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 8,
    backgroundColor: "#fff",
  },
  fab: {
    position: "absolute",
    right: 24,
    bottom: 24,
    width: 52,
    height: 52,
    borderRadius: 10,
    backgroundColor: COLORS.navy,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOpacity: 0.18,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },

  /* ==== MODAIS ==== */
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.25)",
    alignItems: "center",
    justifyContent: "center",
    padding: 16,
  },
  modalCard: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: "#fff",
    borderRadius: 18,
    paddingHorizontal: 18,
    paddingVertical: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    shadowColor: "#000",
    shadowOpacity: 0.12,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  modalAddCard: {
    paddingTop: 20,
    paddingBottom: 20,
  },
  modalDeleteCard: {
    paddingVertical: 18,
  },
  squareIcon: {
    width: 34,
    height: 34,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
    backgroundColor: COLORS.navy,
  },
  addHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 18,
  },
  fieldGroup: {
    marginBottom: 12,
  },
  inputLabel: {
    color: COLORS.text,
    fontWeight: "600",
    marginBottom: 4,
    fontSize: 13,
  },
  input: {
    height: 44,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    fontSize: 15,
    color: COLORS.text,
    backgroundColor: "#fff",
  },
  modalButtonsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 16,
    gap: 12,
  },
  btn: {
    flex: 1,
    height: 46,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  btnText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 15,
  },
  btnGhost: {
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  btnPrimary: {
    backgroundColor: COLORS.navy,
  },
  btnDelete: {
    backgroundColor: COLORS.red,
  },
  deleteHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  deleteIconCircle: {
    marginLeft: "auto",
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: "center",
    justifyContent: "center",
  },
  deleteText: {
    color: COLORS.text,
    marginBottom: 16,
    fontSize: 14,
  },
});


