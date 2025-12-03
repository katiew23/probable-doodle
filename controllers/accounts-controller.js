import { userStore } from "../models/user-store.js";

export const accountsController = {

  index(request, response) {
    const viewData = {
      title: "Login or Sign Up",
    };
    response.render("index", viewData);
  },

  login(request, response) {
    const viewData = {
      title: "Log In to DogWatch",
    };
    response.render("login-view", viewData);
  },

  logout(request, response) {
    request.session.userid = null;
    response.redirect("/");
  },

  signup(request, response) {
    const viewData = {
      title: "Sign Up for DogWatch",
    };
    response.render("signup-view", viewData);
  },

  async register(request, response) {
    const user = request.body;
    
    const newUser = await userStore.addUser(user);
    console.log(`New user registered: ${newUser.email}`);
    
    request.session.userid = newUser._id;
    console.log(`Auto-logged in: ${newUser.email}`);
    
    response.redirect("/dashboard");
  },

  async authenticate(request, response) {
    const user = await userStore.getUserByEmail(request.body.email);

    if (user) {
      request.session.userid = user._id;
      console.log(`User logged in: ${user.email}`);
      response.redirect("/dashboard");
    } else {
      console.log("Login failed: email not found");
      response.redirect("/login");
    }
  },

  async getLoggedInUser(request) {
    const userId = request.session.userid;
    return await userStore.getUserById(userId);
  },

  async showProfile(request, response) {
    const loggedInUser = await accountsController.getLoggedInUser(request);
    
    if (!loggedInUser) {
      return response.redirect("/login");
    }

    response.render("profile-view", { 
      title: "Your Profile", 
      user: loggedInUser 
    });
  },

  async updateProfile(request, response) {
    const loggedInUser = await accountsController.getLoggedInUser(request);

    if (!loggedInUser) {
      return response.redirect("/login");
    }

    console.log("Updating profile for:", loggedInUser._id);

    const updatedData = {
      name: request.body.name,
      email: request.body.email,
    };

    await userStore.updateUser(loggedInUser._id, updatedData);

    response.redirect("/profile");
  },

  async deleteProfile(request, response) {
    const loggedInUser = await accountsController.getLoggedInUser(request);

    if (!loggedInUser) {
      return response.redirect("/login");
    }

    await userStore.deleteUserById(loggedInUser._id);
    
    request.session.destroy(() => {
      console.log("Account deleted + session cleared.");
      response.redirect("/");
    });
  }
};

//this is for all words my user hub everything controlled here
//like space planets for programming controllers and methods all stored separate
//i cant get over how similar programming and web dev2 is with setters and getters and utilities type functions