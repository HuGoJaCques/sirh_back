import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { pool } from "../db.js";

export const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password)
    return res.status(400).json({ message: "Email et mot de passe requis" });

  try {
    const result = await pool.query(
      `SELECT u.*, r.libelle as role
       FROM utilisateur u
       JOIN role r ON u.id_role = r.id_role
       WHERE u.email = $1 AND u.actif = true`,
      [email]
    );

    const user = result.rows[0];
    if (!user) return res.status(401).json({ message: "Identifiants incorrects" });

    const isValid = await bcrypt.compare(password, user.mot_de_passe);
    if (!isValid) return res.status(401).json({ message: "Identifiants incorrects" });

    const token = jwt.sign(
      { id: user.id_utilisateur, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "24h" }
    );

    res.json({
      token,
      user: {
        id:     user.id_utilisateur,
        nom:    user.nom,
        prenom: user.prenom,
        email:  user.email,
        role:   user.role,
      },
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Erreur serveur" });
  }
};

export const me = (req, res) => res.json({ user: req.user });