import React, { useState } from "react";
import axios from "axios";
import "./App.css";

function App() {
  const [query, setQuery] = useState("");
  const [response, setResponse] = useState(null);
  const [loading, setLoading] = useState(false);

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await axios.post("/query", {
        question: query,
      });

      // If the API returns an answer
      if (res.data.answer) {
        setResponse({
          answer: res.data.answer,
          url: res.data.url,
        });
      } else {
        setResponse({ message: "No relevant documents found" });
      }
    } catch (error) {
      console.error("Error fetching data", error);
      setResponse({ message: "Error fetching data" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="App">
      <h1>Ask a Question</h1>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Enter your question"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <button type="submit">Submit</button>
      </form>

      {loading && <p>Loading...</p>}

      {response && (
        <div className="response">
          {response.answer ? (
            <>
              {/* <a href={response.url} target="_blank" rel="noopener noreferrer">
                <h2>{response.url}</h2>
              </a> */}
              <p>{response.answer}</p>
            </>
          ) : (
            <p>{response.message}</p>
          )}
        </div>
      )}
    </div>
  );
}

export default App;
