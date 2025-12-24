map_compare_api_dir = $(shell dirname $(realpath $(firstword $(MAKEFILE_LIST))))

clean:
	rm -fr app/data

data:
	mkdir app/data


# Using uv

install:
	uv sync

test:
	uv run pytest

check:
	uv run ruff check

style:
	uv run ruff format


run-api:
	uv run uvicorn app.main:app --reload


# Using docker

docker-build:
	docker build . -t map_compare:latest

docker-test: data docker-build
	docker run -t -i -p 8000:8000 -v ${map_compare_api_dir}/data:/data map_compare:latest pytest --cov map_compare --cov tests --cov-report term-missing

docker-run-app: data docker-build
	docker run -t -i -p 8000:8000 -v ${map_compare_api_dir}/data:/data map_compare:latest
