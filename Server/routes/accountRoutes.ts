import express  from "express";
import { protect } from "../middlewares/authMiddleware.js";
import { AddAccounts, disconnectAccounts, getAccounts } from "../controllers/accountsController.js";

const accountRouter=express.Router();


accountRouter.get('/',protect,getAccounts);
accountRouter.post('/',protect,AddAccounts)
accountRouter.delete('/:id',protect,disconnectAccounts)

export default accountRouter