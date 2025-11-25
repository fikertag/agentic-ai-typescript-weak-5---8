import { MessagesState } from "@/ai/context/shared";

export const entryNode = {
  run: async (state: MessagesState) => {
    console.log("ENTRY NODE STATE:", state);

    return {
      ...state,
      agent: "orchestrator",
    };
  },
};
