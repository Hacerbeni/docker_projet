const pool = require("../config/database");

function isPositiveInteger(value) {
  return /^\d+$/.test(String(value)) && Number(value) > 0;
}

exports.createUser = async (req, res, next) => {
  const { name, email } = req.body;

  if (typeof name !== "string" || !name.trim()) {
    return res.status(400).json({ error: "Le champ name est requis" });
  }

  if (typeof email !== "string" || !email.trim()) {
    return res.status(400).json({ error: "Le champ email est requis" });
  }

  try {
    const result = await pool.query(
      `INSERT INTO users (name, email)
       VALUES ($1, $2)
       RETURNING id, name, email, created_at`,
      [name.trim(), email.trim().toLowerCase()]
    );

    return res.status(201).json(result.rows[0]);
  } catch (error) {
    if (error.code === "23505") {
      return res.status(409).json({ error: "Cet email est deja utilise" });
    }
    return next(error);
  }
};

exports.getUsers = async (req, res, next) => {
  try {
    const result = await pool.query(
      "SELECT id, name, email, created_at FROM users ORDER BY id"
    );
    return res.json(result.rows);
  } catch (error) {
    return next(error);
  }
};

exports.getUserById = async (req, res, next) => {
  if (!isPositiveInteger(req.params.id)) {
    return res.status(400).json({ error: "Identifiant utilisateur invalide" });
  }

  try {
    const result = await pool.query(
      "SELECT id, name, email, created_at FROM users WHERE id = $1",
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Utilisateur introuvable" });
    }

    return res.json(result.rows[0]);
  } catch (error) {
    return next(error);
  }
};

exports.deleteUser = async (req, res, next) => {
  if (!isPositiveInteger(req.params.id)) {
    return res.status(400).json({ error: "Identifiant utilisateur invalide" });
  }

  try {
    const result = await pool.query(
      "DELETE FROM users WHERE id = $1 RETURNING id",
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Utilisateur introuvable" });
    }

    return res.status(204).send();
  } catch (error) {
    return next(error);
  }
};
