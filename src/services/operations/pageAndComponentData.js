import { toast } from "react-hot-toast";
import { setProgress } from "../../slices/loadingBarSlice";
import { apiConnector } from "../apiConnector";
import { catalogData, courseEndpoints } from "../apis";
import GetAvgRating from "../../utils/avgRating";

export const getCatalogaPageData = async (categoryId, dispatch) => {
  // const toastId = toast.loading("Loading...");
  dispatch(setProgress(50));
  let result = [];
  try {
    const response = await apiConnector(
      "POST",
      catalogData.CATALOGPAGEDATA_API,
      { categoryId: categoryId },
    );
    console.log("CATALOG PAGE DATA API RESPONSE....", response);
    if (!response.data.success)
      throw new Error("Could not Fetch Category page data error", response);

    result = response?.data;
  } catch (error) {
    console.log("CATALOG PAGE DATA API ERROR....", error);
    toast.error("No Course added to this category yet");
    result = error.response?.data;
  }
  // toast.dismiss(toastId);
  dispatch(setProgress(100));
  return result;
};

// Version for home page that gets all courses and creates appropriate data structure
export const getHomePageCourseData = async (dispatch) => {
  dispatch(setProgress(50));
  let result = {
    selectedCourses: [],
    differentCourses: [],
    mostSellingCourses: [],
  };

  try {
    const response = await apiConnector(
      "GET",
      courseEndpoints.GET_ALL_COURSE_API,
    );
    console.log("GET ALL COURSES API RESPONSE....", response);

    if (!response.data.success) {
      throw new Error("Could not Fetch Courses");
    }

    const allCourses = response.data.data || [];

    if (allCourses.length > 0) {
      // Filter courses that have reviews, then calculate average rating and sort by highest rating for "Most Popular"
      const coursesWithReviews = allCourses.filter((course) => {
        const ratings = course.ratingAndReviews || [];
        return ratings.length > 0;
      });

      const coursesWithRating = coursesWithReviews.map((course) => {
        const avgRating = GetAvgRating(course.ratingAndReviews);
        return { ...course, avgRating };
      });

      const popularCourses = [...coursesWithRating]
        .sort((a, b) => b.avgRating - a.avgRating)
        .slice(0, 10);

      // Get courses with students enrolled for "Students are learning" - use correct field name
      const enrolledCourses = [...allCourses]
        .filter((course) => {
          // Check the correct field name from schema: studentsEnrolled
          return course.studentsEnrolled && course.studentsEnrolled.length > 0;
        })
        .sort((a, b) => {
          const aCount = a.studentsEnrolled?.length || 0;
          const bCount = b.studentsEnrolled?.length || 0;
          return bCount - aCount;
        })
        .slice(0, 10);

      console.log("Total courses:", allCourses.length);
      console.log("Courses with reviews:", coursesWithReviews.length);
      console.log("Popular courses:", popularCourses.length);
      console.log("Enrolled courses:", enrolledCourses.length);
      console.log("Sample course structure:", allCourses[0]);

      result = {
        selectedCourses: popularCourses,
        differentCourses: enrolledCourses,
        mostSellingCourses: popularCourses,
      };
    }
  } catch (error) {
    console.log("GET ALL COURSES API ERROR (Home Page)....", error);
    // Don't show toast for home page, just return empty arrays
  }

  dispatch(setProgress(100));
  return result;
};

// Version for catalog page that doesn't show error toast
export const getCatalogaPageDataSilent = async (categoryId, dispatch) => {
  dispatch(setProgress(50));
  let result = [];
  try {
    const response = await apiConnector(
      "POST",
      catalogData.CATALOGPAGEDATA_API,
      { categoryId: categoryId },
    );
    console.log("CATALOG PAGE DATA API RESPONSE....", response);
    if (!response.data.success)
      throw new Error("Could not Fetch Category page data error", response);

    result = response?.data;
  } catch (error) {
    console.log("CATALOG PAGE DATA API ERROR (Silent)....", error);
    // Don't show toast for home page
    result = error.response?.data;
  }
  dispatch(setProgress(100));
  return result;
};
