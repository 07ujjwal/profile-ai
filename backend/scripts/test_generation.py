
from backend.app.rag.generation.generator import generate_answer


def main():

    query = input(
        "\nAsk a question about Ujjwal's portfolio: "
    )

    print("\n========== GENERATED ANSWER ==========\n")

    answer = generate_answer(query)

    print(answer)


if __name__ == "__main__":
    main()
