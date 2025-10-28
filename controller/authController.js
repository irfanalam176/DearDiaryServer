import bcrypt from 'bcrypt';
import db from '../model/db.js';

export async function register(req, res) {
    const { username, password } = req.body;
    const saltRound = process.env.SALT_ROUND;

    try {
        // Hash password
        const passwordHash = await bcrypt.hash(password, parseInt(saltRound));

        const sql = "INSERT INTO users(username, password_hash) VALUES (?, ?)";
        const [response] = await db.execute(sql, [username.trim(), passwordHash]);

        if (response.affectedRows > 0) {
            return res.status(200).json({ message: "User registered" });
        }
    } catch (e) {
        if (e.code === 'ER_DUP_ENTRY') {
            // MySQL duplicate entry error
            return res.status(400).json({ message: "Username already exists" });
        }
        console.error("Internal server error:", e);
        return res.status(500).json({ message: "Internal server error" });
    }
}
export async function login(req, res) {
    const { username, password } = req.body;
    try {
        
            const checkUser =  `SELECT * FROM users WHERE username = ?`
            const [response] = await db.execute(checkUser,[username.trim()])
            
            if(response.length==0){
                return res.status(404).json({message:"user not found"})
            }
            const chekcPassword = `SELECT password_hash FROM users WHERE username = ?`
            const [hashPassword] = await db.execute(chekcPassword,[username])
            
            const isMatch = await bcrypt.compare(password,hashPassword[0].password_hash)
            if(isMatch==false){
                return res.status(401).json({message:"Wrong password"})
            }

            res.status(200).json({message:"login successfull"})
           
            
       
    } catch (e) {
        console.error("Internal server error:", e);
        return res.status(500).json({ message: "Internal server error" });
    }
}
