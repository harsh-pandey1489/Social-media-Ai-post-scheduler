// get all accounts
//get /api/accounts

import { Request, Response } from "express";
import { AuthRequest } from "../middlewares/authMiddleware.js";
import { Account } from "../models/Account.js";
import zernio from "../config/zernio.js";
import { error } from "node:console";

export const getAccounts = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const accounts = await Account.find({ user: req.user._id })
        res.json(accounts)
    }
    catch (error: any) {
        res.status(500).json({ message: error?.message || "server error" });

    }
}


//add accounts

export const AddAccounts = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const { platform, handle, avatarUrl } = req.body;
        const account = await Account.create({
            user: req.user._id,
            platform,
            handle,
            avatarUrl,
        });
        res.status(201).json(account)
    }
    catch (error: any) {
        res.status(500).json({ message: error?.message || "server error" });

    }
}


//DisConnect account


export const disconnectAccounts = async (req: AuthRequest, res: Response): Promise<void> => {
    try {
        const account = await Account.findOne({ _id: req.params.id, user: req.user._id })
        if (!account) {
            res.status(404).json({
                message: "Account not found"
            })
            return;
        }
        if (account.zernioAccountId) {
            try {
                await zernio.accounts.deleteAccount({ path: { accountId: account.zernioAccountId } })
            }
            catch (err) {
                res.status(500).json({ message: error?.response?.data?.message || error?.message })
                return
            }
        }
        await account.deleteOne()
        res.json({ message: "account disconnected succesfully" })
    }
    catch (error: any) {
        res.status(500).json({ message: error?.message || "server error" });

    }
}