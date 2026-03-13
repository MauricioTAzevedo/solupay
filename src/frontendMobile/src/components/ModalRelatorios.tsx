import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  StyleSheet,
  ActivityIndicator,
  Alert,
} from "react-native";

import DateTimePicker from "@react-native-community/datetimepicker";
import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";

import { useRelatorios } from "../services/hooks/useRelatorios";
import { gerarPDF } from "../utils/pdfGenerator";
import type { TipoRelatorio } from "../@types/relatorios";

interface Props {
  visible: boolean;
  onClose: () => void;
  userId: string;
  userName: string;
}

const tipos: TipoRelatorio[] = [
  "fluxo-caixa",
  "patrimonio-liquido",
  "progresso-objetivos",
];

const tiposNomes: Record<TipoRelatorio, string> = {
  "fluxo-caixa": "Fluxo de Caixa",
  "patrimonio-liquido": "Patrimônio Líquido",
  "progresso-objetivos": "Progresso de Objetivos",
};

export function ModalRelatorio({ visible, onClose, userId, userName }: Props) {
  const { gerarRelatorio, loading } = useRelatorios();

  const [tipoSelecionado, setTipoSelecionado] =
    useState<TipoRelatorio>("fluxo-caixa");

  const [dataInicio, setDataInicio] = useState(() => {
    const date = new Date();
    date.setDate(date.getDate() - 30);
    return date;
  });
  
  const [dataFim, setDataFim] = useState(new Date());

  const [showInicio, setShowInicio] = useState(false);
  const [showFim, setShowFim] = useState(false);

  async function handleGerar() {
    try {
      console.log('🚀 Iniciando geração de relatório...');
      console.log('📋 Dados:', {
        userId,
        userName,
        tipoSelecionado,
        dataInicio: dataInicio.toISOString(),
        dataFim: dataFim.toISOString(),
      });

      if (!userId) {
        Alert.alert('Erro', 'ID do usuário não encontrado');
        return;
      }

      if (dataInicio > dataFim) {
        Alert.alert('Erro', 'Data inicial não pode ser maior que data final');
        return;
      }

      const dados = await gerarRelatorio({
        userId,
        tipoRelatorio: tipoSelecionado,
        dataInicio: dataInicio.toISOString(),
        dataFim: dataFim.toISOString(),
      });

      console.log('✅ Dados recebidos da API');

      const pdfBase64 = await gerarPDF(
        dados,
        tipoSelecionado,
        dataInicio,
        dataFim,
        userName
      );

      if (!pdfBase64) {
        throw new Error("Erro ao gerar PDF");
      }

      console.log('✅ PDF gerado em base64');

      const fileName = `relatorio_${tipoSelecionado}_${Date.now()}.pdf`;
      const fileUri = `${FileSystem.documentDirectory}${fileName}`;

      console.log('📁 Salvando arquivo em:', fileUri);

      await FileSystem.writeAsStringAsync(fileUri, pdfBase64, {
        encoding: FileSystem.EncodingType.Base64,
      });

      console.log('✅ Arquivo salvo:', fileUri);

      const sharingAvailable = await Sharing.isAvailableAsync();
      
      if (sharingAvailable) {
        await Sharing.shareAsync(fileUri, {
          mimeType: 'application/pdf',
          dialogTitle: `Relatório - ${tiposNomes[tipoSelecionado]}`,
          UTI: 'com.adobe.pdf',
        });
        console.log('✅ Arquivo compartilhado');
      } else {
        Alert.alert('Sucesso', `Relatório salvo em: ${fileUri}`);
      }

      onClose();

    } catch (error: any) {
      console.error('❌ Erro completo:', error);
      
      let mensagemErro = 'Erro ao gerar relatório';
      
      if (error.message) {
        mensagemErro = error.message;
      }

      Alert.alert('Erro', mensagemErro);
    }
  }

  return (
    <Modal visible={visible} animationType="slide" transparent>
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <Text style={styles.title}>Gerar Relatório</Text>

          <Text style={styles.label}>Tipo de Relatório:</Text>
          {tipos.map((t) => (
            <TouchableOpacity
              key={t}
              style={[
                styles.tipoBtn,
                tipoSelecionado === t && styles.tipoBtnSelecionado,
              ]}
              onPress={() => setTipoSelecionado(t)}
            >
              <Text
                style={[
                  styles.tipoText,
                  tipoSelecionado === t && styles.tipoTextSelecionado,
                ]}
              >
                {tiposNomes[t]}
              </Text>
            </TouchableOpacity>
          ))}

          <Text style={styles.label}>Data Início:</Text>
          <TouchableOpacity
            onPress={() => setShowInicio(true)}
            style={styles.dateBtn}
          >
            <Text style={styles.dateText}>
              {dataInicio.toLocaleDateString("pt-BR")}
            </Text>
          </TouchableOpacity>

          {showInicio && (
            <DateTimePicker
              value={dataInicio}
              mode="date"
              display="default"
              onChange={(_, date) => {
                setShowInicio(false);
                if (date) setDataInicio(date);
              }}
              maximumDate={new Date()}
            />
          )}

          <Text style={styles.label}>Data Fim:</Text>
          <TouchableOpacity
            onPress={() => setShowFim(true)}
            style={styles.dateBtn}
          >
            <Text style={styles.dateText}>
              {dataFim.toLocaleDateString("pt-BR")}
            </Text>
          </TouchableOpacity>

          {showFim && (
            <DateTimePicker
              value={dataFim}
              mode="date"
              display="default"
              onChange={(_, date) => {
                setShowFim(false);
                if (date) setDataFim(date);
              }}
              maximumDate={new Date()}
            />
          )}

          <TouchableOpacity
            style={[styles.gerarBtn, loading && styles.gerarBtnDisabled]}
            onPress={handleGerar}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.gerarText}>Gerar Relatório</Text>
            )}
          </TouchableOpacity>

          <TouchableOpacity 
            onPress={onClose} 
            style={styles.cancelarBtn}
            disabled={loading}
          >
            <Text style={styles.cancelarText}>Cancelar</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modal: {
    width: "90%",
    maxWidth: 400,
    padding: 20,
    backgroundColor: "#fff",
    borderRadius: 12,
    elevation: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
    color: "#051634",
  },
  label: {
    fontWeight: "600",
    marginTop: 15,
    marginBottom: 8,
    fontSize: 14,
    color: "#051634",
  },
  tipoBtn: {
    padding: 12,
    marginTop: 6,
    borderWidth: 1,
    borderColor: "#E7ECF3",
    borderRadius: 8,
    backgroundColor: "#fff",
  },
  tipoBtnSelecionado: {
    backgroundColor: "#051634",
    borderColor: "#051634",
  },
  tipoText: {
    textTransform: "capitalize",
    fontSize: 14,
    color: "#051634",
  },
  tipoTextSelecionado: {
    color: "#fff",
    fontWeight: "600",
  },
  dateBtn: {
    padding: 12,
    borderWidth: 1,
    borderColor: "#E7ECF3",
    borderRadius: 8,
    marginTop: 6,
    backgroundColor: "#F8F9FA",
  },
  dateText: {
    fontSize: 14,
    color: "#051634",
  },
  gerarBtn: {
    backgroundColor: "#40B26D",
    padding: 14,
    marginTop: 25,
    borderRadius: 8,
    alignItems: "center",
  },
  gerarBtnDisabled: {
    backgroundColor: "#97A1AF",
  },
  gerarText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
  },
  cancelarBtn: {
    marginTop: 12,
    padding: 12,
  },
  cancelarText: {
    textAlign: "center",
    color: "#BF0000",
    fontSize: 14,
    fontWeight: "600",
  },
});