// components/InterruptBubble.tsx
import { useState } from "react";

export function InterruptBubble({
  interrupt,
  onApprove,
  onReject,
  onEdit,
}: any) {
  const action = interrupt.actionRequests[0];
  const [isEditing, setIsEditing] = useState(false);
  const [editedArgs, setEditedArgs] = useState(action.args);

  const handleEditSubmit = () => {
    onEdit(editedArgs);
    setIsEditing(false);
  };

  const handleEditCancel = () => {
    setIsEditing(false);
    setEditedArgs(action.args); // Reset
  };

  console.log("Interrupt action request:", action);

  return (
    <div className="my-8 p-6 border-2 border-orange-500 bg-orange-50 rounded-xl max-w-2xl mx-auto">
      <div className="flex items-start gap-4">
        <div className="text-3xl">⚠️</div>
        <div className="flex-1">
          <p className="font-bold text-lg mb-3">Agent requests permission:</p>
          <div className="bg-white p-4 rounded-lg border font-mono text-sm mb-4">
            <span className="text-purple-600 font-bold">{action.name}</span>
            {Object.keys(action.args).length > 0 && (
              <pre className="mt-2 text-gray-700">
                {JSON.stringify(action.args, null, 2)}
              </pre>
            )}
          </div>
          {isEditing ? (
            <div className="bg-white p-4 rounded-lg border mb-4">
              <h3 className="font-bold mb-2">Edit Arguments:</h3>
              <div className="space-y-2">
                <input
                  type="email"
                  placeholder="Recipient"
                  value={editedArgs.recipient || ""}
                  onChange={(e) =>
                    setEditedArgs({ ...editedArgs, recipient: e.target.value })
                  }
                  className="w-full p-2 border rounded"
                />
                <input
                  type="text"
                  placeholder="Subject"
                  value={editedArgs.subject || ""}
                  onChange={(e) =>
                    setEditedArgs({ ...editedArgs, subject: e.target.value })
                  }
                  className="w-full p-2 border rounded"
                />
                <textarea
                  placeholder="Body"
                  value={editedArgs.body || ""}
                  onChange={(e) =>
                    setEditedArgs({ ...editedArgs, body: e.target.value })
                  }
                  className="w-full p-2 border rounded"
                  rows={3}
                />
              </div>
              <div className="flex gap-2 mt-3">
                <button
                  onClick={handleEditSubmit}
                  className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
                >
                  Submit Edit
                </button>
                <button
                  onClick={handleEditCancel}
                  className="px-4 py-2 bg-gray-600 text-white rounded hover:bg-gray-700"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <div className="flex gap-3">
              <button
                onClick={onApprove}
                className="px-5 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium"
              >
                Approve
              </button>
              <button
                onClick={() => setIsEditing(true)}
                className="px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
              >
                Edit
              </button>
              <button
                onClick={onReject}
                className="px-5 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium"
              >
                Reject
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
