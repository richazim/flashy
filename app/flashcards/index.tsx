import FlashcardsScreen from "@/screens/Flashcards";
import SplashScreen from "@/screens/Splash";
import { Redirect } from "expo-router";
import { Text, View } from "react-native";

export default function index() {

  // const openMenuModal = () => {
  //   console.log("Open menu modal");
  //   router.push({
  //     pathname: "/post-menu",
  //     params: { 
  //       postId: 2,
  //       user: JSON.stringify({ username: "alice", name: "Alice Wonderland", profilePic: "https://example.com/alice.jpg" }),
  //      },
  //   });
  // };

  return (
    <>
      <FlashcardsScreen/>
    </>
  )
}