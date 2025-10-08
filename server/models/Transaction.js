import mongoose from "mongoose";
import Stripe from 'stripe';

const transctionSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    planId: { type: String, required: true },
    amount: { type: Number, required: true },
    credits: { type: Number, requires: true },
    idPlaid: { type: Boolean, default: false }
}, { timeseries: true })

const Transction= mongoose.model('Transction', transctionSchema)

export default Transction;