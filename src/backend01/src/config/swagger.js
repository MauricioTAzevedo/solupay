import swaggerJsdoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";

const options = {
    definition: {
        openapi: "3.0.0",
        info: {
            title: "Solupay Documentation",
            version: "1.0.0",
            description: "Documentação automática gerada com Swagger (OpenAPI 3.0)",
        },
        servers: [
            {
                url: "http://localhost:4000",
                description: "Servidor local",
            },
        ],
        components: {
            schemas: {
                User: {
                    type: "object",
                    required: ["nome", "email", "senha"],
                    properties: {
                        _id: {
                            type: "string",
                            description: "ID do usuário (gerado automaticamente pelo MongoDB)",
                        },
                        nome: {
                            type: "string",
                            description: "Nome completo do usuário",
                        },
                        email: {
                            type: "string",
                            description: "E-mail único do usuário",
                        },
                        senha: {
                            type: "string",
                            description: "Senha criptografada do usuário",
                        },
                        criadoEm: {
                            type: "string",
                            format: "date-time",
                            description: "Data de criação do usuário",
                        },
                    },
                    example: {
                        _id: "671b9c5aebf6b2f9a08e12d4",
                        nome: "Maria Eduarda",
                        email: "maria@gmail.com",
                        senha: "$2b$10$9jSx...",
                        criadoEm: "2025-10-06T18:45:32.123Z",
                    },
                },
            },
        },
    },
    apis: ["./src/routes/*.js"],
};

const swaggerSpec = swaggerJsdoc(options);

export { swaggerUi, swaggerSpec };
