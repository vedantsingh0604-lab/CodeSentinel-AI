
import asyncio

from app.services.github_service import fetch_repository


async def main():

    result = await fetch_repository(
        "https://github.com/pallets/flask",
        max_files=5,
    )

    print("\nRepository:", result["repository"])
    print("Branch:", result["branch"])
    print("Stars:", result["stars"])
    print("Forks:", result["forks"])
    print("Files fetched:", result["files_fetched"])

    print("\nDetected source files:\n")

    for file in result["files"]:
        print(
            file["path"],
            "|",
            file["language"],
            "|",
            file["size"],
            "bytes",
        )


if __name__ == "__main__":
    asyncio.run(main())

