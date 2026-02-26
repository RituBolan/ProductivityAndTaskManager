const mongoose= require("mongoose");
const {createHmac, randomBytes}= require("crypto");
const {createTokenForUser,}= require("../services/auth");

const userSchema= new mongoose.Schema({
    name:{
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,
        unique: true,
    },
    salt: {
        type: String,
    },
    password: {
        type: String,
        required: true,
    },
    profileImageUrl:{
        type: String,
        default: "https://res.cloudinary.com/dhtpcpdy7/image/upload/v1772108232/default_liwn6a.jpg",
    },
    phone: {
        type: String,
    },
    dateOfBirth: {
        type: Date,
    },
    gender: {
        type: String,
    },
    isProfileComplete: {
        type: Boolean,
        default: false,
    }
    
},{ timestamps: true});

userSchema.pre("save",async function(){
    if(!this.isModified("password")) return ;

    const salt= randomBytes(16).toString("hex");

    const hashedPassword=createHmac("sha256",salt).
    update(this.password).digest("hex");

    this.salt=salt;
    this.password= hashedPassword;
});

userSchema.statics.matchPasswordAndGenerateToken= async function(email, password){
    const user= await this.findOne({email});
    if( !user) throw new Error("user not found");

    const salt=user.salt;
    const hashedPassword=user.password;

    const userProvideHash= createHmac("sha256", salt).
    update(password).digest("hex");

    if( hashedPassword!== userProvideHash) throw new Error("Incorrect password");

    const token=createTokenForUser(user);

    return token;
};

const User= mongoose.model("user",userSchema);

module.exports= User;