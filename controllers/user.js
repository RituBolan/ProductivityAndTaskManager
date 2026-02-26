const User= require("../models/user");
const {createTokenForUser}= require("../services/auth");

async function handlePostEditProfile(req, res){
    try{
    const user = await User.findById(req.user._id);

    user.name = req.body.name;
    user.email = req.body.email;
    user.phone = req.body.phone;
    user.gender = req.body.gender;
    user.dateOfBirth = req.body.dateOfBirth;

    if(req.file){
        user.profileImageUrl = "/uploads/"+ req.file.filename;
    }
    await user.save();
    res.redirect("/profile");
}catch(err){
    console.error(err);
}
}

async function handlePostSignin( req,res){
    try{
        const {email, password} = req.body;
        const token= await User.matchPasswordAndGenerateToken(email, password);
        
        return res.cookie("token",token, {
            httpOnly: true,
            secure: false,
            sameSite: "strict",
        }).redirect("/");
    }catch(error){
        return res.render("signin",{
            error: "Incorrect email or password",
        });
    }
}

async function handlePostSignup(req,res){
    const {name, email, password} = req.body;
    
        try{
            const existingUser = await User.findOne({ email });
            if(existingUser) {
                throw new Error("Account with this Email already exists");
            }
    
            const user = await User.create({
                name,
                email,
                password
            });
        const token=createTokenForUser(user);
        res.cookie("token",token);
        return res.redirect("/user/complete-profile");
        }
        catch(error){
            console.error(error);
            return res.redirect("/user/signup?error=ServerError");
        }
}

async function handlePostCompleteProfile(req, res) {
    try {
        const updateData = {
            dateOfBirth: req.body.dateOfBirth,
            gender: req.body.gender,
            phone: req.body.phone,
            isProfileComplete: true,
        };

        if (req.file) {
            updateData.profileImageUrl = req.file.path;
        }

        await User.findByIdAndUpdate(req.user._id, updateData);

        res.redirect("/dashboard");
    } catch (err) {
        console.error(err);
        res.status(500).send("Error completing profile");
    }
}

module.exports= {
    handlePostSignin,
    handlePostSignup,
    handlePostCompleteProfile,
    handlePostEditProfile,
};