// import { useCallback, useEffect, useState } from 'react';
// import {
//   AudioClip,
//   createFlashcard,
//   createGroup,
//   createResponse,
//   Flashcard,
//   Group,
//   loadGroups, saveGroups
// } from '@/types/data';

// export function useGroups() {
//   const [groups, setGroups] = useState<Group[]>([]);
//   const [loading, setLoading] = useState(true);

//   useEffect(() => {
//     loadGroups().then(g => {
//       setGroups(g);
//       setLoading(false);
//     });
//   }, []);

//   const persist = useCallback(async (updated: Group[]) => {
//     setGroups(updated);
//     await saveGroups(updated);
//   }, []);

//   const addGroup = useCallback(async (name: string) => {
//     const group = createGroup(name, groups.length);
//     await persist([...groups, group]);
//     return group;
//   }, [groups, persist]);

//   const deleteGroup = useCallback(async (groupId: string) => {
//     await persist(groups.filter(g => g.id !== groupId));
//   }, [groups, persist]);

//   const updateGroupName = useCallback(async (groupId: string, name: string) => {
//     await persist(groups.map(g => g.id === groupId ? { ...g, name } : g));
//   }, [groups, persist]);

//   const addFlashcard = useCallback(async (groupId: string) => {
//     const card = createFlashcard();
//     await persist(groups.map(g =>
//       g.id === groupId
//         ? { ...g, flashcards: [...g.flashcards, card] }
//         : g
//     ));
//     return card;
//   }, [groups, persist]);

//   const updateFlashcard = useCallback(async (groupId: string, card: Flashcard) => {
//     await persist(groups.map(g =>
//       g.id === groupId
//         ? { ...g, flashcards: [...g.flashcards, card] }
//         : g
//     ));
//     return card;
//   }, [ groups, persist ])

//   const deleteFlashcard = useCallback(async (groupId: string, cardId: string) => {
//     await persist(groups.map(g =>
//       g.id === groupId
//         ? { ...g, flashcards: g.flashcards.filter(c => c.id !== cardId) }
//         : g
//     ));
//   }, [groups, persist]);

//   const setQuestion = useCallback(async (groupId: string, cardId: string, audio: AudioClip) => {
//     await persist(groups.map(g =>
//       g.id === groupId
//         ? {
//             ...g, flashcards: g.flashcards.map(c =>
//               c.id === cardId ? { ...c, question: audio } : c
//             )
//           }
//         : g
//     ));
//   }, [groups, persist]);

//   const addResponse = useCallback(async (
//     groupId: string, cardId: string, audio: AudioClip, isCorrect: boolean
//   ) => {
//     const resp = createResponse(audio, isCorrect);
//     await persist(groups.map(g =>
//       g.id === groupId
//         ? {
//             ...g, flashcards: g.flashcards.map(c =>
//               c.id === cardId ? { ...c, responses: [...c.responses, resp] } : c
//             )
//           }
//         : g
//     ));
//     return resp;
//   }, [groups, persist]);

//   const deleteResponse = useCallback(async (groupId: string, cardId: string, respId: string) => {
//     await persist(groups.map(g =>
//       g.id === groupId
//         ? {
//             ...g, flashcards: g.flashcards.map(c =>
//               c.id === cardId
//                 ? { ...c, responses: c.responses.filter(r => r.id !== respId) }
//                 : c
//             )
//           }
//         : g
//     ));
//   }, [groups, persist]);

//   const setResponseCorrect = useCallback(async (
//     groupId: string, cardId: string, respId: string, isCorrect: boolean
//   ) => {
//     await persist(groups.map(g =>
//       g.id === groupId
//         ? {
//             ...g, flashcards: g.flashcards.map(c =>
//               c.id === cardId
//                 ? {
//                     ...c, responses: c.responses.map(r =>
//                       r.id === respId ? { ...r, isCorrect } : r
//                     )
//                   }
//                 : c
//             )
//           }
//         : g
//     ));
//   }, [groups, persist]);

//   const getGroup = useCallback((groupId: string) =>
//     groups.find(g => g.id === groupId), [groups]);

//   const getFlashcard = useCallback((groupId: string, cardId: string) =>
//     groups.find(g => g.id === groupId)?.flashcards.find(c => c.id === cardId),
//     [groups]);

//   return {
//     groups, loading,
//     addGroup, deleteGroup, updateGroupName,
//     getFlashcard, addFlashcard, deleteFlashcard, updateFlashcard, 
//     setQuestion,
//     addResponse, deleteResponse, 
//     setResponseCorrect,
//     getGroup, 
//   };
// }
