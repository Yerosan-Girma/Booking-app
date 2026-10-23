import express from "express";
const router = express.Router();

router.get("/", (req, res) => {
    res.send(" get request to the auth route")
});
router.get("/login", (req, res) => {
    res.send(" get request to the login route")
});
router.get("/register", (req, res) => {
    res.send(" get request to the register route")
}); 

export default router;


