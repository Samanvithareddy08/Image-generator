import jwt from 'jsonwebtoken';

const userAuth = async (req, res, next) => {
    try {
        const authHeader = req.headers.authorization;  // ✅ Get Authorization header
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ success: false, message: "No token provided" });
        }

        const token = authHeader.split(" ")[1]; // ✅ Extract the actual token
        const tokenDecode = jwt.verify(token, process.env.JWT_SECRET);

        if (!tokenDecode.id) {
            return res.status(401).json({ success: false, message: "Not authorized. Please log in." });
        }

        req.userId = tokenDecode.id;  // ✅ Attach user ID to `req.userId`
        next();  // ✅ Call `next()` only if token is valid

    } catch (error) {
        return res.status(401).json({ success: false, message: "Invalid token" });
    }
};

export default userAuth;
