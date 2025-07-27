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
    tags = [
        "${DOCKER_HOST}/${DOCKER_GROUP}/${app}:${TAG_CHANNEL}",
        "${DOCKER_HOST}/${DOCKER_GROUP}/${app}:${TAG_MAJOR}",
        "${DOCKER_HOST}/${DOCKER_GROUP}/${app}:${TAG_MINOR}",
        "${DOCKER_HOST}/${DOCKER_GROUP}/${app}:${TAG_PATCH}"
    ]
}
