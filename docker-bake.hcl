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
    name = "app-${app}"
    context = "."
    dockerfile = "./Dockerfile"
    matrix = {
        "app" = [ "eam-js", "horizons" ]
    }
    args = {
        APP_NAME = "${app}"
    }
    # one cache scope per app, otherwise the matrix targets overwrite each other's cache
    cache-from = GITHUB_ACTIONS == "true" ? ["type=gha,scope=${app}"] : []
    cache-to = GITHUB_ACTIONS == "true" ? ["type=gha,scope=${app},mode=max"] : []
    tags = [
        "${DOCKER_HOST}/${DOCKER_GROUP}/${app}:${TAG_CHANNEL}",
        "${DOCKER_HOST}/${DOCKER_GROUP}/${app}:${TAG_MAJOR}",
        "${DOCKER_HOST}/${DOCKER_GROUP}/${app}:${TAG_MINOR}",
        "${DOCKER_HOST}/${DOCKER_GROUP}/${app}:${TAG_PATCH}"
    ]
}
