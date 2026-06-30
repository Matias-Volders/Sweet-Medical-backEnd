const service = require("../../src/services/usuarioService");

jest.mock("../../src/repositories/usuarioRepository");
jest.mock("../../src/repositories/pacienteRepository");
jest.mock("../../src/repositories/medicoRepository");
jest.mock("../../src/utils/mongoUtils");
jest.mock("bcryptjs")
jest.mock("jsonwebtoken");

const usuarioRepo = require("../../src/repositories/usuarioRepository");
const pacienteRepo = require("../../src/repositories/pacienteRepository");
const medicoRepo = require("../../src/repositories/medicoRepository");
const mongoUtils = require("../../src/utils/mongoUtils");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

beforeEach(() => {
    jest.clearAllMocks();
    mongoUtils.validarObjectId.mockReturnValue(undefined);
    bcrypt.compare.mockResolvedValue(true);
    jwt.sign.mockReturnValue("fake_token");
});

describe("usuarioService", () => {
    it("crea un usuario paciente", async () => {
        usuarioRepo.getByEmail.mockResolvedValue(null);
        usuarioRepo.create.mockResolvedValue({
            _id: "usuario-1",
            email: "paciente@test.com",
            rol: "PACIENTE",
        });

        const result = await service.crearUsuario({
            email: "paciente@test.com",
            password: "123456",
            rol: "PACIENTE",
        });

        expect(usuarioRepo.create).toHaveBeenCalledWith(expect.objectContaining({
            email: "paciente@test.com",
            rol: "PACIENTE",
            activo: true,
        }));
        expect(result.rol).toBe("PACIENTE");
    });

    it("no permite dos usuarios con el mismo email", async () => {
        usuarioRepo.getByEmail.mockResolvedValue({ _id: "usuario-existente" });

        await expect(service.crearUsuario({
            email: "duplicado@test.com",
            password: "123456",
            rol: "PACIENTE",
        })).rejects.toMatchObject({ statusCode: 409 });
    });

    it("loguea un paciente y devuelve su perfil", async () => {
        usuarioRepo.getByEmail.mockResolvedValue({
            _id: "usuario-1",
            email: "paciente@test.com",
            password: "123456",
            rol: "PACIENTE",
            perfilId: "paciente-1",
            activo: true,
        });

        const result = await service.login("paciente@test.com", "123456");

        expect(result.usuario.rol).toBe("PACIENTE");
        expect(result.usuario.perfilId).toBe("paciente-1");
    });

    it("loguea un médico y devuelve su perfil", async () => {
        usuarioRepo.getByEmail.mockResolvedValue({
            _id: "usuario-2",
            email: "medico@test.com",
            password: "123456",
            rol: "MEDICO",
            perfilId: "medico-1",
            activo: true,
        });

        const result = await service.login(
            "medico@test.com",
            "123456"
        );

        expect(result.usuario.rol).toBe("MEDICO");
        expect(result.usuario.perfilId).toBe("medico-1");
    });

    it("rechaza credenciales inválidas", async () => {
        bcrypt.compare.mockResolvedValue(false);
        usuarioRepo.getByEmail.mockResolvedValue(null);

        await expect(service.login(
            "nadie@test.com",
            "mal"
        )).rejects.toMatchObject({ statusCode: 401 });
    });
});
