variable "DOCKER_HOST" {
    default = "ghcr.io"
}

variable "DOCKER_GROUP" {
    default = "cycrilabs"
}

variable "TAG_CHANNEL" {
    default = "next"
}

variable "TAG_MAJOR" {
    default = "next"
}

variable "TAG_MINOR" {
    default = "next"
}

variable "TAG_PATCH" {
    default = "next"
}

# Set to "true" by GitHub Actions. Enables the GitHub Actions layer cache,
# which is not reachable for local builds.
variable "GITHUB_ACTIONS" {
    default = ""
}

target "default" {
    name = "app-${item.app}"
    context = "."
    dockerfile = "./Dockerfile"
    # `app` is the Nx project, `image` the published image name. The vuestra app
    # publishes as vuestra-ui, since ghcr.io/cycrilabs/vuestra is the backend image.
    matrix = {
        item = [
            { app = "vuestra", image = "vuestra-ui" },
            { app = "horizons", image = "horizons" }
        ]
    }
    args = {
        APP_NAME = "${item.app}"
    }
    # one cache scope per app, otherwise the matrix targets overwrite each other's cache
    cache-from = GITHUB_ACTIONS == "true" ? ["type=gha,scope=${item.app}"] : []
    cache-to = GITHUB_ACTIONS == "true" ? ["type=gha,scope=${item.app},mode=max"] : []
    tags = [
        "${DOCKER_HOST}/${DOCKER_GROUP}/${item.image}:${TAG_CHANNEL}",
        "${DOCKER_HOST}/${DOCKER_GROUP}/${item.image}:${TAG_MAJOR}",
        "${DOCKER_HOST}/${DOCKER_GROUP}/${item.image}:${TAG_MINOR}",
        "${DOCKER_HOST}/${DOCKER_GROUP}/${item.image}:${TAG_PATCH}"
    ]
}
