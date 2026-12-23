from pathlib import Path
import subprocess
import tempfile

ENV_PATH = Path(__file__).parent / ".env"
PRIVATE_KEY_VAR = "JWT_PRIVATE_KEY"
PUBLIC_KEY_VAR = "JWT_PUBLIC_KEY"


def generate_rsa_keypair(bits: int = 2048) -> tuple[str, str]:
    with tempfile.TemporaryDirectory() as tmpdir:
        priv_path = Path(tmpdir) / "private.pem"
        pub_path = Path(tmpdir) / "public.pem"

        subprocess.run(
            ["openssl", "genrsa", "-out", str(priv_path), str(bits)],
            check=True,
            capture_output=True,
        )
        subprocess.run(
            ["openssl", "rsa", "-in", str(priv_path), "-pubout", "-out", str(pub_path)],
            check=True,
            capture_output=True,
        )

        private_pem = priv_path.read_text(encoding="utf-8").strip()
        public_pem = pub_path.read_text(encoding="utf-8").strip()

    return private_pem, public_pem


def format_env_value(value: str) -> str:
    return '"' + value.replace("\n", "\\n") + '"'


def update_env_file(env_path: Path, updates: dict[str, str]) -> None:
    if env_path.exists():
        lines = env_path.read_text(encoding="utf-8").splitlines()
    else:
        lines = []

    remaining = dict(updates)
    new_lines: list[str] = []

    for line in lines:
        stripped = line.lstrip()
        matched_key = None
        for key in remaining:
            if stripped.startswith(f"{key}="):
                matched_key = key
                break

        if matched_key is not None:
            new_lines.append(f"{matched_key}={format_env_value(remaining.pop(matched_key))}")
        else:
            new_lines.append(line)

    if remaining:
        if new_lines and new_lines[-1] != "":
            new_lines.append("")
        for key, value in remaining.items():
            new_lines.append(f"{key}={format_env_value(value)}")

    env_path.write_text("\n".join(new_lines) + "\n", encoding="utf-8")


def main() -> None:
    private_key, public_key = generate_rsa_keypair()
    update_env_file(
        ENV_PATH,
        {
            PRIVATE_KEY_VAR: private_key,
            PUBLIC_KEY_VAR: public_key,
        },
    )
    print(f"Updated {PRIVATE_KEY_VAR} and {PUBLIC_KEY_VAR} in {ENV_PATH}")


if __name__ == "__main__":
    main()
