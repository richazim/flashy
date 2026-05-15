import EditorScreen from "@/screens/Flashcards/Editor";
import SplashScreen from "@/screens/Splash";
import { Redirect } from "expo-router";
import { Text, View } from "react-native";

export default function Editor() {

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
      <EditorScreen/>
    </>
  )
}