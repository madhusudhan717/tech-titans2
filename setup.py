from setuptools import setup, find_packages  # pyright: ignore[reportMissingModuleSource]

setup(
    name="hospital-digital-twin",
    version="0.1.0",
    packages=find_packages(),
    install_requires=[
        "openai>=2.0.0",
        "python-dotenv>=1.0.0",
    ],
)