import Stripe from "stripe";
import Transction from "../models/Transaction.js";
import User from "../models/User.js";

export const stripeWebhook = async (req, res) => {
    const stripe = new Stripe(process.env.STRIPE_SECRET_KEY)
    const sig = req.headers["stripe-signature"]

    let event

    try {
        event = stripe.webhooks.constructEvent(req.body, sig, process.env.STRIPE_WEBHOOK_SECRET)
    } catch (error) {
        return res.status(400).send(`Webhook Error:${error.message}`)
    }

    try {
        switch (event.type) {
            case "payment_intent.succeeded": {
                const paymentIntent = event.data.object;
                const sessionList = await stripe.checkout.sessions.list({
                    payment_intent: paymentIntent.id,
                })

                const session = sessionList.data[0]
                const { transctionId, appId } = session.metadata

                if (appId === 'quickgpt') {
                    const transction = await Transction.findOne({ _id: transctionId, isPaid: false })
                    await User.updateOne({ _id: transctionId }, { $inc: { credits: transction.credits } })

                    transction.isPaid = true
                    await transction.save()

                }else {
                    return res.json({recieved:true,message:"Igonored event: Invalid app"})
                }
                break
            }
            default:
                console.log("Unhandled event type:",event.type)
                break
            
        } 
        res.json({recieved:true})
    }catch(error){
        res.status(500).send("Internal server error")
        console.error("webhook procession error:",error)
    }
} 