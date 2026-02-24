const {validateToken,} = require("../services/auth");
const Notification= require("../models/notification");
const User=require("../models/user");

function checkForAuthenticationCookie(cookieName){
    return async (req,res,next)=>{
        const tokenCookieValue = req.cookies[cookieName];

        if(!tokenCookieValue) return next();

        try{
            const userPayload= validateToken(tokenCookieValue);
            req.user= await User.findById(userPayload._id).lean();
        }
        catch(error){
            return next();
        }
        next();
    };
}

function requireAuth(req,res,next){ 
    if(!req.user){
        return res.redirect("/user/signin");
    } next();
}

async function attachNotifications( req, res, next){
    if(req.user){
        const notifications= await Notification.find({userId: req.user._id})
        .sort({createdAt: -1}).limit(5).lean();
        const unreadCount = await Notification.countDocuments({
            userId: req.user._id,
            isRead: false,
        });

        res.locals.notifications= notifications;
        res.locals.unreadCount= unreadCount;
    }
    next();
}

module.exports= {
    checkForAuthenticationCookie,
    requireAuth,
    attachNotifications,
};