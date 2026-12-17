import apiClient from "../services/apiClient";

export const fetchQuizQuestions = async () => {
    try {
        const response = await apiClient.get("/quiz/questions");

        return response.data.questions;
    } catch (error) {
        console.error("Error fetching quiz questions:", error);

        throw new Error(
            error.response?.data?.message ||
            "Failed to fetch quiz questions"
        );
    }
};

export const submitQuiz = async (answers) => {
    const response = await apiClient.put("/quiz/convert-points", { answers });
    return response.data;
};

export const getUserDetails = async () => {
    try {
        const response = await apiClient.get("/quiz/get-points");

        return response;
    } catch (error) {
        console.error(
            "Error while retrieving user quiz info:",
            error
        );

        throw error;
    }
};