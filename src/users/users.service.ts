import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MacrosResponseDto } from './dto/macros-response.dto.js';
import { PreferencesResponseDto } from './dto/preferences-response.dto.js';
import { UpdatePreferencesDto } from './dto/update-preferences.dto.js';
import { UpdateMacrosDto } from './dto/update-macros.dto.js';
import { UserResponseDto } from './dto/user-response.dto.js';
import { User } from './entities/user.entity.js';
import { Role } from './enums/role.enum.js';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private readonly usersRepository: Repository<User>,
  ) {}

  // Incluye password (que por defecto no se selecciona) para poder verificar el login
  findByEmailWithPassword(email: string): Promise<User | null> {
    return this.usersRepository
      .createQueryBuilder('user')
      .addSelect(['user.password', 'user.twoFASecret'])
      .where('user.email = :email', { email })
      .getOne();
  }

  // Incluye twoFASecret (que por defecto no se selecciona)
  findByIdWithTwoFASecret(id: string): Promise<User | null> {
    return this.usersRepository
      .createQueryBuilder('user')
      .addSelect('user.twoFASecret')
      .where('user.id = :id', { id })
      .getOne();
  }

  async saveTwoFASecret(id: string, secret: string): Promise<void> {
    await this.usersRepository.update(id, { twoFASecret: secret });
  }

  async activateTwoFA(id: string): Promise<void> {
    await this.usersRepository.update(id, { twoFAEnabled: true });
  }

  // Devuelve las cuatro metas del usuario (null las que aún no configura)
  async getMacros(id: string): Promise<MacrosResponseDto> {
    const user = await this.usersRepository.findOneByOrFail({ id });
    return toMacrosResponse(user);
  }

  // Actualiza solo las metas enviadas y devuelve las cuatro metas resultantes
  async updateMacros(
    id: string,
    dto: UpdateMacrosDto,
  ): Promise<MacrosResponseDto> {
    // El DTO puede traer las propiedades como undefined; solo se actualizan las enviadas
    const changes = Object.fromEntries(
      Object.entries(dto).filter(([, value]) => value !== undefined),
    );
    if (Object.keys(changes).length > 0) {
      await this.usersRepository.update(id, changes);
    }
    const user = await this.usersRepository.findOneByOrFail({ id });
    return toMacrosResponse(user);
  }

  async getPreferences(id: string): Promise<PreferencesResponseDto> {
    const user = await this.usersRepository.findOneByOrFail({ id });
    return toPreferencesResponse(user);
  }

  // Guardar las restricciones (incluso vacías) marca la pregunta como respondida
  async updatePreferences(
    id: string,
    dto: UpdatePreferencesDto,
  ): Promise<PreferencesResponseDto> {
    const changes = Object.fromEntries(
      Object.entries(dto).filter(([, value]) => value !== undefined),
    );
    await this.usersRepository.update(id, {
      ...changes,
      preferencesCompleted: true,
    });
    return this.getPreferences(id);
  }

  async findAll(): Promise<UserResponseDto[]> {
    const users = await this.usersRepository.find({
      order: { createdAt: 'ASC', email: 'ASC' },
    });
    return users.map(toUserResponse);
  }

  async changeRole(
    adminId: string,
    id: string,
    role: Role,
  ): Promise<UserResponseDto> {
    // Si el admin pudiera quitarse el rol, el sistema podría quedarse sin administradores
    if (id === adminId) {
      throw new BadRequestException('No puedes cambiar tu propio rol');
    }
    const user = await this.usersRepository.findOneBy({ id });
    if (!user) throw new NotFoundException('Usuario no encontrado');

    if (user.role !== role) {
      await this.usersRepository.update(id, { role });
    }
    return toUserResponse({ ...user, role });
  }

  findByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findOneBy({ email });
  }

  findById(id: string): Promise<User | null> {
    return this.usersRepository.findOneBy({ id });
  }

  create(data: Pick<User, 'email' | 'password'>): Promise<User> {
    return this.usersRepository.save(this.usersRepository.create(data));
  }
}

// Devuelve solo las cuatro metas, sin el resto de datos del usuario
function toMacrosResponse(user: User): MacrosResponseDto {
  return {
    dailyCalories: user.dailyCalories,
    dailyProtein: user.dailyProtein,
    dailyCarbs: user.dailyCarbs,
    dailyFat: user.dailyFat,
  };
}

// Arma la respuesta campo por campo para no exponer password, twoFASecret ni las metas
function toUserResponse(user: User): UserResponseDto {
  return {
    id: user.id,
    email: user.email,
    role: user.role,
    twoFAEnabled: user.twoFAEnabled,
    createdAt: user.createdAt,
  };
}

function toPreferencesResponse(user: User): PreferencesResponseDto {
  return {
    dietPreference: user.dietPreference,
    avoidedAllergens: user.avoidedAllergens,
    preferencesCompleted: user.preferencesCompleted,
  };
}
