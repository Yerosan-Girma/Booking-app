import express from "express";
const router = express.Router();

router.get("/", (req, res) => {
    res.send(" get request to the auth route")
});
export default router;
