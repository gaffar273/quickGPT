import express from "express"
import { imageMessageController, textMessageController } from "../controllers/massageController.js"
import { protect } from '../middlewaires/auth.js'

const messageRouter=express.Router()

messageRouter.post('/text',protect ,textMessageController)
messageRouter.post('/image',protect, imageMessageController)

export default messageRouter