const bcrypt = require("bcryptjs");

const password = "admin123"; // ← Votre mot de passe
const hash = bcrypt.hashSync(password, 10);

console.log("Hash à insérer en base :");
console.log(hash);
