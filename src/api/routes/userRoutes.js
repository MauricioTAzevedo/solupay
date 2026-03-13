import { Router } from "express";
import { getUsers, createUser, updateUser, deleteUser } from "../controllers/userController.js";

const router = Router();

router.get("/", getUsers);

router.post("/", createUser);

router.patch("/:id", updateUser)

router.delete("/:id", deleteUser)

router.get("/me", async (req, res) => {
    try {
        const response = await axios.get(`${BACKEND01_URL}/api/users/me`, {
            headers: { Authorization: req.headers.authorization }
        });
        res.json(response.data);
    } catch (error) {
        res.status(error.response?.status || 500).json({
            error: error.response?.data?.error || "Erro ao buscar usuário"
        });
    }
});


export default router;