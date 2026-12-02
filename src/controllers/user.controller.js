import { User } from "../models/user.model.js";
const registerUser = async (req, res) => {
    try{
        const { fullName, email, username, password } = req.body;
        if(
            [fullName, email, username, password].some((field) => field?.trim() === "")
        ){
            return res.status(400).json({ error: "All fields are compulsory!" });
        }
        const existedUser = await User.findOne({
            $or: [{ username }, { email }]
        });

        if(existedUser){
            return res.status(409).json({ error: "Username or Email is already in use!" });
        }
            
        const user = await User.create({
            fullName,
            email,
            username: username.toLowerCase(),
            password
        });

        const createdUser = await User.findById(user._id).select("-password");
        if (!createdUser) {
            return res.status(500).json({ error: "Database is throwing error while saving!" });
        }
        return res.status(201).json({ 
            message: "User registered successfully!", 
            data: createdUser 
        });
    } catch (error) {
        console.log("Signup error occurs: ", error);
        res.status(500).json({ error: "Server is in problem!" });
    }
};
const loginUser=async(req,res)=>{
    try{
const {email,username,password}=req.body;
if((!email?.trim() && !username?.trim())|| !password?.trim()){
    return res.status(400).json({error:"Email or username and password are required"});
}
    
const user=await User.findOne({
$or: [{username},{email}]
});
if(!user){
    return res.status(404).json({error:"User does not exist"});
}
const isPasswordValid = await user.isPasswordCorrect(password);
if(!isPasswordValid){
    return res.status(401).json({error:"Invalid user credentials"});
}
const accessToken=user.generateAccessToken();
const refreshToken=user.generateRefreshToken();
user.refreshToken=refreshToken;
 await user.save({ validateBeforeSave: false });
 const loggedInUser = await User.findById(user._id).select("-password -refreshToken");
 const options = {
    httpOnly: true,
    secure: true
};
return res
    .status(200)
    .cookie("accessToken", accessToken, options)
    .cookie("refreshToken", refreshToken, options)
    .json({
        message: "User logged in successfully",
        user: loggedInUser,
        accessToken,
        refreshToken
    });

}catch (error) {
        return res.status(500).json({ error: error.message });
    }
};
const logoutUser = async (req, res) => {
  try {
    await User.findByIdAndUpdate(
      req.user._id,
      {
        $unset: {
          refreshToken: 1,
        },
      },
      {
        new: true,
      }
    );

    const options = {
      httpOnly: true,
      secure: true,
    };

    return res
      .status(200)
      .clearCookie("accessToken", options)
      .clearCookie("refreshToken", options)
      .json({ message: "User logged out successfully" });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
};

export { registerUser,loginUser,logoutUser };
