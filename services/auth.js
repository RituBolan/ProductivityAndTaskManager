const jwt= require("jsonwebtoken");
const secret=process.env.JWTSECRET;

function createTokenForUser(user){
    const payload={
        name: user.name,
        profileImageUrl: user.profileImageUrl,
        _id: user._id,
        email: user.email,

    };

    const token=jwt.sign(payload,secret);
    return token;
}

function validateToken(token){
    const payload=jwt.verify(token,secret);
    return payload;
}

module.exports={
    createTokenForUser,
    validateToken,
};