export const aboutController = {
  index(request, response) {
    const viewData = {
      title: "About DogWatch",
    };
    console.log("DogWatch About page rendering");
    response.render("about-view", viewData);
  },
};
