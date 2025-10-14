const UserService = require(`../services/userService`);
const userService = new UserService();

exports.getAllUsers = async (req, res) => {
    try {
        const users = await userService.getAll();
        // Devolver solo los campos importantes
        const usersClean = users.map(({ nombre, apellido, email, telefono }) => ({ nombre, apellido, email, telefono }));
        res.status(200).json({ mensaje: `Usuarios obtenidos ✅`, data: usersClean });
    } catch (error) {
        res.status(500).json({ mensaje: `Error al obtener usuarios ❌`, error: error.message });
    }
};

exports.getUser = async (req, res) => {
    try {
        const id = req.params.id;
        const user = await userService.filterById(id);

        if (!user) {
            return res.status(404).json({ mensaje: `Usuario no encontrado ❌` });
        }

        const { nombre, apellido, email, telefono } = user.toObject();
        res.status(200).json({ mensaje: `Usuario encontrado ✅`, data: { nombre, apellido, email, telefono } });
    } catch (error) {
        res.status(500).json({ mensaje: `Error al obtener usuario ❌`, error: error.message });
    }
};

exports.createUser = async (req, res) => {
    try {
        const data = req.body;
        const newUser = await userService.create(data);

        const { nombre, apellido, email, telefono } = newUser.toObject();
        res.status(201).json({
            mensaje: `Usuario creado correctamente ✅`,
            data: { nombre, apellido, email, telefono }
        });
    } catch (error) {
        res.status(500).json({ mensaje: `Error al crear usuario ❌`, error: error.message });
    }
};

exports.updateUser = async (req, res) => {
    try {
        const id = req.params.id;
        const updatedUser = await userService.update(id, req.body);

        if (!updatedUser) {
            return res.status(404).json({ mensaje: `Usuario no encontrado ❌` });
        }

        const { nombre, apellido, email, telefono } = updatedUser.toObject();
        res.status(200).json({
            mensaje: `Usuario modificado correctamente ✏️`,
            id,
            nuevosDatos: { nombre, apellido, email, telefono }
        });
    } catch (error) {
        res.status(500).json({ mensaje: `Error al modificar usuario ❌`, error: error.message });
    }
};

exports.deleteUser = async (req, res) => {
    try {
        const id = req.params.id;
        const result = await userService.delete(id);

        if (result.deletedCount === 0) {
            return res.status(404).json({ mensaje: `Usuario no encontrado ❌` });
        }

        res.status(200).json({
            mensaje: `Usuario eliminado ❌`,
            id
        });
    } catch (error) {
        res.status(500).json({ mensaje: `Error al eliminar usuario ❌`, error: error.message });
    }
};
