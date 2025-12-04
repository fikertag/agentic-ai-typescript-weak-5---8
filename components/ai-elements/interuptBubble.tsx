// components/InterruptBubble.tsx
export function InterruptBubble({ interrupt, onApprove, onReject }: any) {
  const action = interrupt.actionRequests[0];

  console.log("Interrupt action request:", action);

  return (
    <div className="my-8 p-6 border-2 border-orange-500 bg-orange-50 rounded-xl max-w-2xl mx-auto">
      <div className="flex items-start gap-4">
        <div className="text-3xl">Warning</div>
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
          <div className="flex gap-3">
            <button
              onClick={onApprove}
              className="px-5 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 font-medium"
            >
              Approve
            </button>
            <button
              onClick={onReject}
              className="px-5 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 font-medium"
            >
              Reject
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
