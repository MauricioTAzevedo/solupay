import mongoose from "mongoose";
import { ModelService } from "../services/ModelService.js";
import { parseDateStart, parseDateEnd } from "../utils/dateUtils.js"; 

function getDefaultPeriod(startDate, endDate) {
  if (startDate && endDate) return { startDate, endDate };

  const now = new Date();
  const start = parseDateStart(now);
  const end = parseDateEnd(now);
  return { startDate: start, endDate: end };
}

function createUserFilter(userId) {
    if (!userId) return {};
  
    const cleanId = userId.trim();
  
    let userObjectId = null;
    if (mongoose.Types.ObjectId.isValid(cleanId)) {
      userObjectId = new mongoose.Types.ObjectId(cleanId);
    }
  
    return {
      $or: [
        { _idUsuario: cleanId },
        ...(userObjectId ? [{ _idUsuario: userObjectId }] : []),
      ],
    };
  }
  
  export const despesasPorCategoria = async (userId, startDate, endDate) => {
    try {
      const Despesa = await ModelService.getModel("Despesa");
      const Categoria = await ModelService.getModel("Categoria");
      const userFilter = createUserFilter(userId);
  
      const start = startDate ? parseDateStart(startDate) : parseDateStart(new Date());
      const end = endDate ? parseDateEnd(endDate) : parseDateEnd(new Date());
  
      // Buscar despesas
      const despesas = await Despesa.find({
        ...userFilter,
        datadespesa: { $gte: start, $lte: end },
      }).lean();
  
      console.log("Despesas encontradas:", despesas.length);
  
      // Coletar todos os IDs de categoria únicos
      const categoriaIds = [...new Set(despesas.map(d => d._idCategoria?.toString()).filter(Boolean))];
      
      console.log("IDs de categorias encontrados:", categoriaIds);
      
      // Buscar categorias
      const categoriasMap = {};
      if (categoriaIds.length > 0) {
        const categorias = await Categoria.find({ _id: { $in: categoriaIds } }).lean();
        
        console.log("Categorias encontradas no banco:", categorias.length);
        
        // DEBUG: Verificar a estrutura de cada categoria
        categorias.forEach((cat, index) => {
          console.log(`Categoria ${index + 1}:`, {
            _id: cat._id,
            nomeCategoria: cat.nomeCategoria,
            tipoCategoria: cat.tipoCategoria
          });
        });
        
        categorias.forEach(cat => {
          // USAR nomeCategoria QUE É O CAMPO CORRETO
          const nome = cat.nomeCategoria || "Sem nome";
          categoriasMap[cat._id.toString()] = nome;
        });
      }
  
      console.log("Mapa de categorias:", categoriasMap);
  
      // Agrupar despesas por categoria
      const resultado = {};
      for (const d of despesas) {
        const catId = d._idCategoria?.toString();
        const nomeCategoria = categoriasMap[catId] || "Outros";
        console.log(`Despesa ${d._id}: categoria=${nomeCategoria}, valor=${d.valordespesa}`);
        resultado[nomeCategoria] = (resultado[nomeCategoria] || 0) + (Number(d.valordespesa) || 0);
      }
  
      console.log("Resultado final agrupado:", resultado);
      return Object.entries(resultado).map(([categoria, total]) => ({
        categoria,
        total,
      }));
    } catch (error) {
      console.error("Erro em despesasPorCategoria:", error);
      return [];
    }
  };

export const economiaMensal = async (userId, startDate, endDate) => {
  const Receita = await ModelService.getModel("Receita");
  const Despesa = await ModelService.getModel("Despesa");
  const userFilter = createUserFilter(userId);

  const { startDate: start, endDate: end } = getDefaultPeriod(startDate, endDate);

  const receitas = await Receita.find({
    ...userFilter,
    dataReceita: { $gte: start, $lte: end },
  }).lean();

  const despesas = await Despesa.find({
    ...userFilter,
    datadespesa: { $gte: start, $lte: end },
  }).lean();

  const totalReceitas = receitas.reduce((acc, r) => acc + (Number(r.valorReceita) || 0), 0);
  const totalDespesas = despesas.reduce((acc, d) => acc + (Number(d.valordespesa) || 0), 0);

  return {
    totalReceitas,
    totalDespesas,
    economia: totalReceitas - totalDespesas,
  };
};

export const evolucaoDespesas = async (userId, startDate, endDate) => {
  const Despesa = await ModelService.getModel("Despesa");
  const userFilter = createUserFilter(userId);

  const dataInicio = new Date(startDate);
  const dataFim = new Date(endDate);
  
  const resultados = [];
  
  const mesesDiff = (dataFim.getFullYear() - dataInicio.getFullYear()) * 12 + 
                   (dataFim.getMonth() - dataInicio.getMonth()) + 1;

  for (let i = 0; i < mesesDiff; i++) {
    const ref = new Date(Date.UTC(dataInicio.getUTCFullYear(), dataInicio.getUTCMonth() + i, 1));
    const inicioMes = parseDateStart(ref);
    const fimMes = parseDateEnd(new Date(Date.UTC(ref.getUTCFullYear(), ref.getUTCMonth() + 1, 0)));

    const despesas = await Despesa.find({
      ...userFilter,
      datadespesa: { $gte: inicioMes, $lte: fimMes },
    }).lean();

    const total = despesas.reduce((acc, d) => acc + (Number(d.valordespesa) || 0), 0);
    
    resultados.push({
      mes: ref.toLocaleString("pt-BR", { month: "short" }),
      total,

      name: ref.toLocaleString("pt-BR", { month: "short" }),
      value: total
    });
  }

  return resultados;
};
export const contasPorSaldo = async (userId) => {
  try {
    const backend01Url = `http://localhost:4000/api/contas`;
    console.log('📡 Buscando contas de:', backend01Url);
    
    const response = await fetch(backend01Url, {
      method: 'GET',
      headers: {
        'x-user-id': userId, 
        'Content-Type': 'application/json'
      }
    });
    
    if (!response.ok) {
      throw new Error(`Backend01 retornou status ${response.status}`);
    }
    
    const contas = await response.json();
    console.log(`✅ Retornando ${contas.length} contas do backend01`);
    
    return contas.map(c => ({
      nomeConta: c.banco || "Conta sem nome",
      saldo: convertSaldo(c.saldo), 
    }));
  } catch (error) {
    console.error("Erro ao buscar contas do backend01:", error);
    throw new Error("Erro ao obter contas bancárias");
  }
};

function convertSaldo(saldo) {
  if (!saldo) return 0;
  
  if (saldo.$numberDecimal !== undefined) {
    return parseFloat(saldo.$numberDecimal);
  }
  
  if (saldo && typeof saldo === 'object') {
    return parseFloat(saldo.toString());
  }
  
  return Number(saldo) || 0;
}