import express from 'express'
import { getPlans, purchasePlan } from '../controllers/creditController.js'
import { protect } from "../middlewaires/auth.js";

const creditRouter=express.Router()

creditRouter.get('/plans',getPlans)
creditRouter.post('/purchase',protect , purchasePlan)

export default creditRouter