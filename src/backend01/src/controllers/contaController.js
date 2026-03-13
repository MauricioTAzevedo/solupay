import mongoose from "mongoose";
import ContaBancaria from "../models/ContaBancaria.js";

export async function createConta(req, res) {
    try {
        const { _idUsuario, tipoConta, banco, saldo } = req.body;

        if (!_idUsuario || !tipoConta || !banco) {
            return res.status(400).json({ error: "Todos os campos obrigatórios devem ser preenchidos" });
        }

        const conta = await ContaBancaria.create({
            _idUsuario,
            tipoConta,
            banco,
            saldo
        })

        res.status(201).json(conta);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
}

export async function getContas(req, res) {
    try {
      const userId = req.headers["x-user-id"];
      if (!userId) return res.status(400).json({ error: "User ID não fornecido" });
      const contas = await ContaBancaria.find({ _idUsuario: userId }).populate("_idUsuario", "nome email").exec();
      res.json(contas);
    } catch (error) {
      console.error("Erro ao buscar contas:", error);
      res.status(500).json({ error: error.message });
    }
}

export async function updateSaldo(idConta, valor, operacao) {
    try {
        if (!idConta) throw new Error("ID da conta é obrigatório");
        if (valor === undefined || valor === null) throw new Error("Valor é obrigatório");
        if (!operacao) throw new Error("Operação é obrigatória");

        const conta = await ContaBancaria.findById(idConta);

        if (!conta) throw new Error("Conta não encontrada");

        if (conta.status !== "ativa") {
            throw new Error(`Conta está ${conta.status}, não deve haver movimentação!`);
        }

        let saldoAtual;
        if (typeof conta.saldo === 'object' && conta.saldo.toString) {
            saldoAtual = parseFloat(conta.saldo.toString());
        } else {
            saldoAtual = parseFloat(conta.saldo);
        }

        const valorNumerico = parseFloat(valor);
        if (isNaN(valorNumerico)) {
            throw new Error("Valor deve ser numérico");
        }

        if (operacao === "adicao") {
            saldoAtual += valorNumerico;
        } else if (operacao === "subtracao") {
            saldoAtual -= valorNumerico;
        } else {
            throw new Error("Operação Inválida. Use 'adicao' ou 'subtracao'");
        }

        conta.saldo = mongoose.Types.Decimal128.fromString(saldoAtual.toFixed(2));
        await conta.save();

        return conta;
    } catch (error) {
        throw error;
    }
}

export async function inativarConta(idConta, idContaDestino) {
    try {
        const conta = await ContaBancaria.findById(idConta);

        if (!conta) throw new Error("Conta não encontrada!");

        if (conta.status === "inativa") throw new Error("Conta já está inativa!");

        conta.status = "inativa";
        await conta.save();

        return { message: "Conta inativada com sucesso!", conta };
    } catch (error) {
        throw new Error(error.message);
    }
}

export async function deleteConta(idConta, idContaDestino) {
    try {
        const conta = await ContaBancaria.findById(idConta);

        if (!conta) throw new Error("Conta não encontrada!");

        /* LÓGICA DE TRANSFERÊNCIA (DESATIVADA/COMENTADA)
           Mantida aqui caso precise reativar futuramente.
        
        if (conta.status === "inativa") throw new Error("Conta já está inativa!");

        const saldoAtual = parseFloat(conta.saldo.toString());

        if (saldoAtual > 0) {
            if (!idContaDestino) throw new Error("É necessário informar uma conta para transferência do saldo!")

            const contaDestino = await ContaBancaria.findById(idContaDestino);

            if (!contaDestino) throw new Error("Conta destino não encontrada!");

            if (contaDestino.status === "inativa") throw new Error("Conta destino está inativa!");

            const saldoDestino = parseFloat(contaDestino.saldo.toString());
            const novoSaldo = saldoDestino + saldoAtual;
            
            contaDestino.saldo = mongoose.Types.Decimal128.fromString(novoSaldo.toFixed(2));
            await contaDestino.save();

            conta.saldo = mongoose.Types.Decimal128.fromString("0");
        }

        conta.status = "inativa";
        await conta.save();
        */

        await ContaBancaria.findByIdAndDelete(idConta);

        return { message: "Conta excluída permanentemente com sucesso!" };
    } catch (error) {
        throw new Error(error.message);
    }
}