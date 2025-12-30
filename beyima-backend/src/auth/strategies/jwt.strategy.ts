import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { ConfigService } from '@nestjs/config';

export interface JwtPayload {
    sub: string; // userId
    email: string;
    organisationId: string;
    role: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
    constructor(private configService: ConfigService) {
        super({
            jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
            ignoreExpiration: false,
            secretOrKey: configService.get<string>('JWT_SECRET') || 'beyima_secret_key_change_in_production',
        });
    }

    async validate(payload: JwtPayload) {
        if (!payload.sub || !payload.organisationId) {
            throw new UnauthorizedException('Token invalide');
        }

        return {
            userId: payload.sub,
            email: payload.email,
            organisationId: payload.organisationId,
            role: payload.role,
        };
    }
}
