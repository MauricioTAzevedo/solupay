export interface Periodo {
    ano: number;
    mes: number;
    startDate: string;
    endDate: string;
  }
  
  export interface IndicadoresData {
    totalReceitas: number;
    totalDespesas: number;
    objetivosCadastrados: number;
    totalInvestido: number;
    totalGeral: number;
  }
  
  export interface IndicadoresResponse {
    usuario: string;
    periodo: Periodo;
    indicadores: IndicadoresData;
  }